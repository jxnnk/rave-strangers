-- 034_follow_notifications
-- „X folgt dir jetzt“: Beim Folgen bekommt die gefolgte Person eine Benachrichtigung.
-- Bisher gab es dafür weder einen Trigger noch die Art 'follow' in notifications (021/024).
-- Dazu: Benachrichtigungen live über Supabase Realtime (beachtet RLS n_read).
-- Nur anlegen und ändern, keine Daten werden gelöscht. RLS bleibt an.

-- 1) Wer hat es ausgelöst? (für „X folgt dir jetzt“, Link zum Profil)
alter table public.notifications add column if not exists actor_id uuid references public.profiles(id) on delete cascade;

-- 2) Neue Art 'follow' erlauben (Liste aus 021/024 plus 'follow')
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('tickets', 'new_event', 'reminder', 'review', 'follow'));

-- 3) Trigger: neuer Follow -> Benachrichtigung für die gefolgte Person.
--    Nicht bei Blockierung, höchstens eine pro Person und Follower in 24 Stunden (Folgen/Entfolgen-Spam).
create or replace function private.notify_follow() returns trigger
language plpgsql security definer set search_path = public, private as $$
begin
  if new.artist = new.follower then return new; end if;
  if private.is_blocked_between(new.follower, new.artist) then return new; end if;
  if exists (select 1 from notifications n
             where n.profile_id = new.artist and n.kind = 'follow' and n.actor_id = new.follower
               and n.created_at > now() - interval '24 hours') then
    return new;
  end if;
  insert into notifications(profile_id, kind, actor_id) values (new.artist, 'follow', new.follower);
  return new;
end $$;
revoke execute on function private.notify_follow() from public, anon, authenticated;

drop trigger if exists follows_notify on public.follows;
create trigger follows_notify after insert on public.follows
  for each row execute function private.notify_follow();

create index if not exists notifications_actor_idx on public.notifications (actor_id);

-- 4) Live-Updates für Benachrichtigungen (jeder sieht nur seine eigenen, n_read aus 021)
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
