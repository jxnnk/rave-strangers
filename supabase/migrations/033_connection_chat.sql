-- 033_connection_chat
-- PRIO 1 "Connection": eigene Gruppen-Chats (Name + mehrere Leute), Emoji-Reaktionen,
-- Live-Updates über Supabase Realtime. Baut auf 015 / 022 / 023 / 030 / 031 auf.
-- Nur anlegen und ändern, keine Daten werden gelöscht. RLS bleibt überall an.

-- 1) Eigene Gruppen: Kennzeichen + wer sie angelegt hat
alter table public.conversations add column if not exists is_group boolean not null default false;
alter table public.conversations add column if not exists created_by uuid references public.profiles(id) on delete set null;

-- 2) start_chat: nur echte 1:1-Chats wiederverwenden (vorher konnte eine gemeinsame Event-Gruppe zurückkommen)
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
  if not coalesce((select dm_open from user_settings where profile_id = other), true) then
    raise exception 'dm_closed';
  end if;
  if (select count(*) from conversation_members cm join conversations c on c.id = cm.conversation_id
      where cm.profile_id = auth.uid() and c.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate_limited';
  end if;
  insert into conversations default values returning id into cid;
  insert into conversation_members(conversation_id, profile_id) values (cid, auth.uid()), (cid, other);
  return cid;
end $$;

-- Hilfsfunktion: wen darf ich in eine Gruppe holen? (existiert, nicht ich, nicht blockiert, nimmt Nachrichten an)
create or replace function private.can_add_to_group(p uuid) returns boolean
language sql stable security definer set search_path = public, private as $$
  select p is not null and p <> auth.uid()
     and exists (select 1 from profiles where id = p)
     and not private.is_blocked_between(auth.uid(), p)
     and coalesce((select dm_open from user_settings where profile_id = p), true);
$$;
revoke execute on function private.can_add_to_group(uuid) from public, anon, authenticated;

-- 3) Gruppe anlegen: Name 1–60 Zeichen, 1–31 andere Leute, max. 5 neue Gruppen pro Stunde
create or replace function public.create_group(p_title text, p_members uuid[]) returns bigint
language plpgsql security definer set search_path = public, private as $$
declare cid bigint; t text := btrim(coalesce(p_title, '')); m uuid; n int := 0;
begin
  if auth.uid() is null or char_length(t) < 1 or char_length(t) > 60 then raise exception 'invalid'; end if;
  if coalesce(array_length(p_members, 1), 0) < 1 or array_length(p_members, 1) > 31 then raise exception 'invalid'; end if;
  if (select count(*) from conversations where created_by = auth.uid() and is_group
      and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited';
  end if;
  insert into conversations(is_group, title, created_by) values (true, t, auth.uid()) returning id into cid;
  insert into conversation_members(conversation_id, profile_id) values (cid, auth.uid());
  foreach m in array p_members loop
    if private.can_add_to_group(m) then
      insert into conversation_members(conversation_id, profile_id) values (cid, m) on conflict do nothing;
      n := n + 1;
    end if;
  end loop;
  if n = 0 then raise exception 'invalid'; end if;  -- bricht ab, die leere Gruppe wird mit zurückgerollt
  return cid;
end $$;

-- 4) Leute zu einer eigenen Gruppe hinzufügen (nur Mitglieder, max. 32 Personen)
create or replace function public.add_to_group(p_conv bigint, p_members uuid[]) returns int
language plpgsql security definer set search_path = public, private as $$
declare m uuid; n int := 0;
begin
  if auth.uid() is null or not private.in_conversation(p_conv)
     or not exists (select 1 from conversations where id = p_conv and is_group) then
    raise exception 'invalid';
  end if;
  foreach m in array coalesce(p_members, '{}') loop
    exit when (select count(*) from conversation_members where conversation_id = p_conv) >= 32;
    if private.can_add_to_group(m) then
      insert into conversation_members(conversation_id, profile_id) values (p_conv, m) on conflict do nothing;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;

-- 5) Gruppe umbenennen (nur Mitglieder eigener Gruppen)
create or replace function public.rename_group(p_conv bigint, p_title text) returns void
language plpgsql security definer set search_path = public, private as $$
declare t text := btrim(coalesce(p_title, ''));
begin
  if auth.uid() is null or char_length(t) < 1 or char_length(t) > 60 or not private.in_conversation(p_conv) then
    raise exception 'invalid';
  end if;
  update conversations set title = t where id = p_conv and is_group;
end $$;

-- 6) Verlassen: Event-Gruppen und eigene Gruppen (1:1-Chats verlässt man weiter über Blockieren)
create or replace function public.leave_chat(p_conv bigint) returns void
language sql security definer set search_path = public, private as $$
  delete from conversation_members
  where conversation_id = p_conv and profile_id = auth.uid()
    and exists (select 1 from conversations c where c.id = p_conv and (c.event_id is not null or c.is_group));
$$;

-- 7) Chat-Liste: eigene Gruppen zählen als Gruppe (gleiche Spalten wie in 023, Apps müssen nichts ändern)
create or replace function public.my_chats2()
returns table(conversation_id bigint, is_group boolean, title text, event_id bigint, members int,
              other_id uuid, other_handle text, other_name text, other_verified boolean,
              last_body text, last_at timestamptz, last_sender uuid, last_sender_name text, unread int)
language sql stable security definer set search_path = public, private as $$
  select me.conversation_id, (c.event_id is not null or c.is_group), c.title, c.event_id,
         (select count(*)::int from conversation_members x where x.conversation_id = me.conversation_id),
         o.profile_id, p.handle::text, p.display_name, p.verified,
         lm.body, lm.created_at, lm.sender, lp.display_name,
         (select count(*)::int from messages m where m.conversation_id = me.conversation_id
            and m.sender <> auth.uid() and m.created_at > me.last_read_at
            and not private.is_blocked_between(auth.uid(), m.sender))
  from conversation_members me
  join conversations c on c.id = me.conversation_id
  left join lateral (select x.profile_id from conversation_members x
                     where x.conversation_id = me.conversation_id and x.profile_id <> me.profile_id
                       and c.event_id is null and not c.is_group limit 1) o on true
  left join profiles p on p.id = o.profile_id
  left join lateral (select body, created_at, sender from messages m
                     where m.conversation_id = me.conversation_id
                       and (m.sender = auth.uid() or not private.is_blocked_between(auth.uid(), m.sender))
                     order by created_at desc limit 1) lm on true
  left join profiles lp on lp.id = lm.sender
  where me.profile_id = auth.uid()
    and (c.event_id is not null or c.is_group
         or (o.profile_id is not null and not private.is_blocked_between(auth.uid(), o.profile_id)))
  order by coalesce(lm.created_at, c.created_at) desc;
$$;

-- 8) In Gruppen (Event oder eigene) darf man schreiben, auch wenn man jemanden darin blockiert hat.
--    Die Nachrichten der blockierten Person sieht man weiter nicht (m_read aus 030).
alter policy m_insert on public.messages with check (
  sender = auth.uid() and private.in_conversation(conversation_id)
  and (
    exists (select 1 from public.conversations c where c.id = messages.conversation_id
            and (c.event_id is not null or c.is_group))
    or not exists (select 1 from public.conversation_members cm
                   where cm.conversation_id = messages.conversation_id
                     and cm.profile_id <> auth.uid() and private.is_blocked_between(auth.uid(), cm.profile_id))));

-- 9) Emoji-Reaktionen: eine pro Person und Nachricht, feste Auswahl
create table if not exists public.message_reactions (
  message_id bigint not null references public.messages(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  emoji text not null check (emoji in ('❤️','🔥','😂','😮','🙌','👍')),
  created_at timestamptz not null default now(),
  primary key (message_id, profile_id)
);
create index if not exists message_reactions_msg on public.message_reactions(message_id);
alter table public.message_reactions enable row level security;
revoke all on public.message_reactions from anon;
grant select, insert, update (emoji), delete on public.message_reactions to authenticated;

create policy mr_read on public.message_reactions for select to authenticated using (
  exists (select 1 from public.messages m where m.id = message_id and private.in_conversation(m.conversation_id))
  and (profile_id = auth.uid() or not private.is_blocked_between(auth.uid(), profile_id)));
create policy mr_insert on public.message_reactions for insert to authenticated with check (
  profile_id = auth.uid()
  and exists (select 1 from public.messages m where m.id = message_id and private.in_conversation(m.conversation_id)));
create policy mr_update on public.message_reactions for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy mr_delete on public.message_reactions for delete to authenticated using (profile_id = auth.uid());

-- 10) Live-Updates: Nachrichten und Reaktionen über Supabase Realtime (beachtet RLS)
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'message_reactions') then
    alter publication supabase_realtime add table public.message_reactions;
  end if;
end $$;

-- 11) Neue Funktionen nur mit Login
do $$
declare f text;
begin
  foreach f in array array[
    'public.start_chat(uuid)',
    'public.create_group(text, uuid[])',
    'public.add_to_group(bigint, uuid[])',
    'public.rename_group(bigint, text)',
    'public.leave_chat(bigint)',
    'public.my_chats2()'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
