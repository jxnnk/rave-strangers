-- 036_messenger
-- Chat als richtiger Messenger (wie Instagram-DMs), Web + App:
--  - Antworten auf eine Nachricht, Bilder und Sprachnachrichten (privater Bucket chat-media), Weiterleiten-Kennzeichen
--  - Nachricht bearbeiten (15 Min.) und zurückziehen, nur eigene, nur über RPC
--  - pro Person und Chat: stummschalten, anpinnen, archivieren, Verlauf löschen, Anfrage annehmen, „Gesehen“
--  - Nachrichtenanfragen: 1:1-Chats von Leuten, denen man nicht folgt, landen im Anfragen-Ordner
--  - Online/zuletzt aktiv mit Datenschutz-Schalter, „Gesehen“ mit Schalter
--  - Suche in Chats, Tippt-gerade über private Realtime-Kanäle (chat:<id>, nur für Mitglieder)
-- Baut auf 015 / 022 / 023 / 030 / 033 auf (033 muss vorher eingespielt sein).
-- Nur anlegen und ändern, keine Daten werden gelöscht. RLS bleibt überall an.

-- 1) Nachrichten: neue Spalten
alter table public.messages add column if not exists reply_to bigint references public.messages(id) on delete set null;
alter table public.messages add column if not exists kind text not null default 'text';
alter table public.messages add column if not exists media_path text;
alter table public.messages add column if not exists media_meta jsonb;
alter table public.messages add column if not exists edited_at timestamptz;
alter table public.messages add column if not exists deleted_at timestamptz;
alter table public.messages add column if not exists forwarded boolean not null default false;
alter table public.messages drop constraint if exists messages_kind_chk;
alter table public.messages add constraint messages_kind_chk check (kind in ('text', 'image', 'voice'));
alter table public.messages drop constraint if exists messages_media_len_chk;
alter table public.messages add constraint messages_media_len_chk check (media_path is null or char_length(media_path) <= 200);
create index if not exists messages_reply_to on public.messages(reply_to) where reply_to is not null;

-- Zusätzliche Regel beim Schreiben (gilt UND mit m_insert aus 033):
-- Medien nur im eigenen Ordner des Chats (<chat>/<ich>/…), Antworten nur auf Nachrichten im selben Chat,
-- neu geschriebene Nachrichten sind nie schon bearbeitet oder zurückgezogen.
drop policy if exists m_insert_shape on public.messages;
create policy m_insert_shape on public.messages as restrictive for insert to authenticated with check (
  edited_at is null and deleted_at is null
  and (
    (kind = 'text' and media_path is null)
    or (kind in ('image', 'voice')
        and media_path like (conversation_id::text || '/' || auth.uid()::text || '/%')
        and position('..' in media_path) = 0)
  )
  and (media_meta is null or (jsonb_typeof(media_meta) = 'object' and pg_column_size(media_meta) < 400))
  and (reply_to is null or exists (select 1 from public.messages r
                                   where r.id = messages.reply_to and r.conversation_id = messages.conversation_id)));

-- 2) Bearbeiten: nur eigene Textnachrichten, höchstens 15 Minuten alt, nicht zurückgezogen
create or replace function public.edit_message(p_id bigint, p_body text) returns void
language plpgsql security definer set search_path = public, private as $$
declare b text := btrim(coalesce(p_body, ''));
begin
  if auth.uid() is null or char_length(b) < 1 or char_length(b) > 2000 or b like '[[%' then raise exception 'invalid'; end if;
  update messages set body = b, edited_at = now()
  where id = p_id and sender = auth.uid() and kind = 'text' and deleted_at is null
    and body not like '[[%' and created_at > now() - interval '15 minutes';
  if not found then raise exception 'invalid'; end if;
end $$;

-- 3) Zurückziehen: eigene Nachricht, Text und Medien-Verweis weg. Gibt den alten Medienpfad zurück,
--    damit die App die Datei selbst aus dem Bucket löscht (Storage-Policy chat_media_delete).
create or replace function public.unsend_message(p_id bigint) returns text
language plpgsql security definer set search_path = public, private as $$
declare old_path text;
begin
  if auth.uid() is null then raise exception 'invalid'; end if;
  select media_path into old_path from messages where id = p_id and sender = auth.uid() and deleted_at is null;
  if not found then raise exception 'invalid'; end if;
  update messages set deleted_at = now(), body = '🚫', media_path = null, media_meta = null, kind = 'text'
  where id = p_id and sender = auth.uid();
  return old_path;
end $$;

-- 4) Einstellungen pro Person und Chat (eigene Zeile, cm_update aus 015)
alter table public.conversation_members add column if not exists muted_until timestamptz;
alter table public.conversation_members add column if not exists pinned_at timestamptz;
alter table public.conversation_members add column if not exists archived_at timestamptz;
alter table public.conversation_members add column if not exists cleared_at timestamptz;   -- „Chat löschen“: Verlauf davor ausblenden
alter table public.conversation_members add column if not exists accepted_at timestamptz;  -- Nachrichtenanfrage angenommen
alter table public.conversation_members add column if not exists seen_at timestamptz;      -- „Gesehen“ (nur wenn read_receipts an)
grant update (last_read_at, muted_until, pinned_at, archived_at, cleared_at, accepted_at, seen_at)
  on public.conversation_members to authenticated;

-- 5) Datenschutz-Schalter (fehlende Zeile = an)
alter table public.user_settings add column if not exists show_activity boolean not null default true;  -- Online/zuletzt aktiv zeigen
alter table public.user_settings add column if not exists read_receipts boolean not null default true;  -- „Gesehen“ senden
alter table public.user_settings add column if not exists notify_messages boolean not null default true; -- Hinweise bei neuen Nachrichten

-- 6) Zuletzt aktiv: eigene Tabelle ohne direkte Lese-Rechte, nur über die Funktionen unten
create table if not exists public.user_activity (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  last_active_at timestamptz
);
alter table public.user_activity enable row level security;
revoke all on public.user_activity from anon, authenticated;

create or replace function public.touch_active() returns void
language plpgsql security definer set search_path = public, private as $$
begin
  if auth.uid() is null then return; end if;
  if not coalesce((select show_activity from user_settings where profile_id = auth.uid()), true) then
    update user_activity set last_active_at = null where profile_id = auth.uid();
    return;
  end if;
  insert into user_activity(profile_id, last_active_at) values (auth.uid(), now())
  on conflict (profile_id) do update set last_active_at = now()
    where user_activity.last_active_at is null or user_activity.last_active_at < now() - interval '45 seconds';
end $$;

-- Wer darf meinen Status sehen? Beide haben den Schalter an, keine Blockierung,
-- und man hat einen gemeinsamen Chat (1:1 oder Gruppe, nicht Event-Chat) oder folgt sich gegenseitig. Wer den Schalter ausmacht, sieht auch andere nicht.
create or replace function public.activity_of(p_ids uuid[]) returns table(profile_id uuid, last_active_at timestamptz)
language sql stable security definer set search_path = public, private as $$
  select a.profile_id, a.last_active_at from user_activity a
  where a.profile_id = any((coalesce(p_ids, '{}'::uuid[]))[1:60])
    and a.profile_id <> auth.uid() and a.last_active_at is not null
    and coalesce((select s.show_activity from user_settings s where s.profile_id = auth.uid()), true)
    and coalesce((select s.show_activity from user_settings s where s.profile_id = a.profile_id), true)
    and not private.is_blocked_between(auth.uid(), a.profile_id)
    and (exists (select 1 from conversation_members x join conversation_members y on y.conversation_id = x.conversation_id
                 join conversations cx on cx.id = x.conversation_id and cx.event_id is null  -- Event-Chats sind offen: kein Status an Fremde
                 where x.profile_id = auth.uid() and y.profile_id = a.profile_id)
         or (exists (select 1 from follows f where f.follower = auth.uid() and f.artist = a.profile_id)
             and exists (select 1 from follows f where f.follower = a.profile_id and f.artist = auth.uid())));
$$;

-- 7) start_chat: wer „Fremde dürfen mir schreiben“ aus hat, kann trotzdem von Leuten angeschrieben werden, denen er folgt
create or replace function public.start_chat(other uuid) returns bigint
language plpgsql security definer set search_path = public, private as $$
declare cid bigint;
begin
  if auth.uid() is null or other = auth.uid() then raise exception 'invalid'; end if;
  if private.is_blocked_between(auth.uid(), other) then raise exception 'blocked'; end if;
  select a.conversation_id into cid from conversation_members a
    join conversation_members b on a.conversation_id = b.conversation_id
    join conversations c on c.id = a.conversation_id
    where a.profile_id = auth.uid() and b.profile_id = other
      and c.event_id is null and not c.is_group
    limit 1;
  if cid is not null then return cid; end if;
  if not coalesce((select dm_open from user_settings where profile_id = other), true)
     and not exists (select 1 from follows where follower = other and artist = auth.uid()) then
    raise exception 'dm_closed';
  end if;
  if (select count(*) from conversation_members cm join conversations c on c.id = cm.conversation_id
      where cm.profile_id = auth.uid() and c.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate_limited';
  end if;
  insert into conversations default values returning id into cid;
  insert into conversation_members(conversation_id, profile_id, accepted_at) values (cid, auth.uid(), now()), (cid, other, null);
  return cid;
end $$;

-- 8) Postfach: alles, was die Chatliste braucht, in einem Aufruf (my_chats2 bleibt für alte App-Versionen)
create or replace function public.my_inbox()
returns table(conversation_id bigint, is_group boolean, title text, event_id bigint, members int,
              other_id uuid, other_handle text, other_name text, other_verified boolean, other_avatar text,
              last_id bigint, last_body text, last_kind text, last_at timestamptz, last_sender uuid,
              last_sender_name text, last_deleted boolean, unread int, muted boolean,
              pinned_at timestamptz, archived_at timestamptz, is_request boolean, created_at timestamptz)
language sql stable security definer set search_path = public, private as $$
  select me.conversation_id, (c.event_id is not null or c.is_group), c.title, c.event_id,
         (select count(*)::int from conversation_members x where x.conversation_id = me.conversation_id),
         o.profile_id, p.handle::text, p.display_name, p.verified, p.avatar_url,
         lm.id, case when lm.deleted_at is null then lm.body end, lm.kind, lm.created_at, lm.sender,
         lp.display_name, lm.deleted_at is not null,
         (select count(*)::int from messages m where m.conversation_id = me.conversation_id
            and m.sender <> auth.uid() and m.deleted_at is null
            and m.created_at > greatest(me.last_read_at, coalesce(me.cleared_at, '-infinity'::timestamptz))
            and not private.is_blocked_between(auth.uid(), m.sender)),
         coalesce(me.muted_until > now(), false), me.pinned_at, me.archived_at,
         (o.profile_id is not null and me.accepted_at is null
          and not exists (select 1 from follows f where f.follower = auth.uid() and f.artist = o.profile_id)
          and not exists (select 1 from messages mm where mm.conversation_id = me.conversation_id and mm.sender = auth.uid())
          and exists (select 1 from messages mm where mm.conversation_id = me.conversation_id and mm.sender = o.profile_id)),
         c.created_at
  from conversation_members me
  join conversations c on c.id = me.conversation_id
  left join lateral (select x.profile_id from conversation_members x
                     where x.conversation_id = me.conversation_id and x.profile_id <> me.profile_id
                       and c.event_id is null and not c.is_group limit 1) o on true
  left join profiles p on p.id = o.profile_id
  left join lateral (select m.id, m.body, m.kind, m.created_at, m.sender, m.deleted_at from messages m
                     where m.conversation_id = me.conversation_id
                       and m.created_at > coalesce(me.cleared_at, '-infinity'::timestamptz)
                       and (m.sender = auth.uid() or not private.is_blocked_between(auth.uid(), m.sender))
                     order by m.created_at desc limit 1) lm on true
  left join profiles lp on lp.id = lm.sender
  where me.profile_id = auth.uid()
    and (c.event_id is not null or c.is_group
         or (o.profile_id is not null and not private.is_blocked_between(auth.uid(), o.profile_id)))
    and (me.cleared_at is null or lm.id is not null)
  order by me.pinned_at desc nulls last, coalesce(lm.created_at, c.created_at) desc;
$$;

-- 9) Suche in den eigenen Chats (nur Text, nichts Zurückgezogenes, nichts von Blockierten, nichts vor „Chat löschen“)
create or replace function public.search_messages(p_q text)
returns table(conversation_id bigint, message_id bigint, body text, created_at timestamptz, sender uuid, sender_name text)
language plpgsql stable security definer set search_path = public, private as $$
declare q text := btrim(coalesce(p_q, ''));
begin
  if auth.uid() is null or char_length(q) < 2 then return; end if;
  q := '%' || replace(replace(replace(left(q, 60), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  return query
    select m.conversation_id, m.id, m.body, m.created_at, m.sender, pr.display_name
    from conversation_members me
    join messages m on m.conversation_id = me.conversation_id
    left join profiles pr on pr.id = m.sender
    where me.profile_id = auth.uid() and m.kind = 'text' and m.deleted_at is null
      and m.created_at > coalesce(me.cleared_at, '-infinity'::timestamptz)
      and left(m.body, 2) <> '[['
      and m.body ilike q
      and (m.sender = auth.uid() or not private.is_blocked_between(auth.uid(), m.sender))
    order by m.created_at desc
    limit 40;
end $$;

-- 10) Bilder und Sprachnachrichten: privater Bucket, Pfad <chat-id>/<user-id>/<datei>.
--     Lesen nur für Mitglieder des Chats, schreiben nur in den eigenen Ordner, max. 8 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-media', 'chat-media', false, 8388608,
        array['image/jpeg', 'image/png', 'image/webp',
              'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/x-m4a'])
on conflict (id) do nothing;

create or replace function private.chat_media_ok(p_name text, p_write boolean) returns boolean
language plpgsql stable security definer set search_path = public, private, storage as $$
declare f text[] := storage.foldername(p_name);
begin
  if auth.uid() is null or coalesce(array_length(f, 1), 0) < 2 or f[1] !~ '^[0-9]{1,18}$' then return false; end if;
  if p_write and f[2] <> auth.uid()::text then return false; end if;
  return exists (select 1 from conversation_members where conversation_id = f[1]::bigint and profile_id = auth.uid());
end $$;
revoke execute on function private.chat_media_ok(text, boolean) from public, anon;
grant execute on function private.chat_media_ok(text, boolean) to authenticated;

drop policy if exists chat_media_select on storage.objects;
create policy chat_media_select on storage.objects for select to authenticated
  using (bucket_id = 'chat-media' and private.chat_media_ok(name, false));
drop policy if exists chat_media_insert on storage.objects;
create policy chat_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'chat-media' and private.chat_media_ok(name, true));
drop policy if exists chat_media_delete on storage.objects;
create policy chat_media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'chat-media' and (storage.foldername(name))[2] = auth.uid()::text);

-- 11) Tippt-gerade: private Realtime-Kanäle „chat:<id>“ (Broadcast), nur für Mitglieder des Chats
do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists rs_chat_rt_read on realtime.messages';
    execute $p$create policy rs_chat_rt_read on realtime.messages for select to authenticated using (
      realtime.messages.extension = 'broadcast'
      and (select realtime.topic()) ~ '^chat:[0-9]{1,18}$'
      and exists (select 1 from public.conversation_members cm
                  where cm.conversation_id = substring((select realtime.topic()) from 6)::bigint
                    and cm.profile_id = auth.uid()))$p$;
    execute 'drop policy if exists rs_chat_rt_write on realtime.messages';
    execute $p$create policy rs_chat_rt_write on realtime.messages for insert to authenticated with check (
      realtime.messages.extension = 'broadcast'
      and (select realtime.topic()) ~ '^chat:[0-9]{1,18}$'
      and exists (select 1 from public.conversation_members cm
                  where cm.conversation_id = substring((select realtime.topic()) from 6)::bigint
                    and cm.profile_id = auth.uid()))$p$;
  end if;
end $$;

-- 12) Live: „Gesehen“ (conversation_members) zusätzlich zu messages / message_reactions aus 033
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'conversation_members') then
    alter publication supabase_realtime add table public.conversation_members;
  end if;
end $$;

-- 13) Neue Funktionen nur mit Login
do $$
declare f text;
begin
  foreach f in array array[
    'public.edit_message(bigint, text)',
    'public.unsend_message(bigint)',
    'public.touch_active()',
    'public.activity_of(uuid[])',
    'public.start_chat(uuid)',
    'public.my_inbox()',
    'public.search_messages(text)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
