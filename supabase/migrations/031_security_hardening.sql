-- 031_security_hardening
-- Ergänzt 030: Funktionen nur noch für eingeloggte Nutzer, Spam-Bremsen,
-- Link-Prüfung in der Datenbank, doppelte Melde-Regeln aufgeräumt.
-- Keine Daten werden gelöscht.

-- 1) Funktionen, die nur mit Login Sinn ergeben: nicht mehr ohne Login aufrufbar
do $$
declare f text;
begin
  foreach f in array array[
    'public.join_event_chat(bigint)',
    'public.leave_chat(bigint)',
    'public.my_blocks()',
    'public.my_chats()',
    'public.my_chats2()',
    'public.my_invites()',
    'public.start_chat(uuid)',
    'public.delete_my_account()',
    'public.admin_ref_stats(integer)',
    'public.approve_artist(bigint)',
    'public.check_in(bigint, double precision, double precision)'
  ] loop
    if to_regprocedure(f) is not null then
      execute format('revoke execute on function %s from public, anon', f);
      execute format('grant execute on function %s to authenticated', f);
    end if;
  end loop;
end $$;

-- 2) Doppelte, ältere Melde-Regeln (gleicher Inhalt wie reports_* aus 030)
drop policy if exists rp_insert on public.reports;
drop policy if exists rp_read   on public.reports;
drop policy if exists rp_update on public.reports;

-- 3) Mitfahr-Anfragen: Fahrer darf nur den Status ändern, nicht Mitfahrer oder Fahrt
revoke update on public.ride_requests from authenticated, anon;
grant update (status) on public.ride_requests to authenticated;

-- 4) Links in Events und Clubs müssen mit http(s) beginnen (kein javascript: usw.)
alter table public.events
  add constraint events_ticket_url_http check (ticket_url is null or ticket_url ~* '^https?://'),
  add constraint events_source_url_http check (source_url is null or source_url ~* '^https?://');
alter table public.venues
  add constraint venues_website_http check (website is null or website ~* '^https?://');

-- 5) Club-Bewertung (ohne Event): eine pro Person und Club
create unique index if not exists reviews_venue_author_once
  on public.reviews (venue_id, author) where event_id is null;

-- 6) Spam-Bremsen pro Nutzer (Admins und Server ausgenommen)
create or replace function private.rate_guard()
returns trigger language plpgsql security definer set search_path = public, private as $$
declare
  u uuid := auth.uid();
  n int;
  lim int;
begin
  if u is null or private.is_admin() then return new; end if;
  case tg_table_name
    when 'events' then
      select count(*) into n from events where created_by = u and created_at > now() - interval '1 day';
      lim := 10;
    when 'crew_posts' then
      select count(*) into n from crew_posts where author = u and created_at > now() - interval '1 hour';
      lim := 15;
    when 'rides' then
      select count(*) into n from rides where driver = u and created_at > now() - interval '1 day';
      lim := 10;
    when 'reviews' then
      select count(*) into n from reviews where author = u and created_at > now() - interval '1 day';
      lim := 30;
    when 'posts' then
      select count(*) into n from posts where author = u and created_at > now() - interval '1 day';
      lim := 20;
    when 'ride_requests' then
      select count(*) into n from ride_requests where passenger = u and created_at > now() - interval '1 day';
      lim := 30;
    when 'artist_verifications' then
      select count(*) into n from artist_verifications where profile_id = u and created_at > now() - interval '1 day';
      lim := 3;
    when 'venue_members' then
      select count(*) into n from venue_members where profile_id = u and created_at > now() - interval '1 day';
      lim := 5;
    else
      return new;
  end case;
  if n >= lim then raise exception 'rate_limited'; end if;
  return new;
end $$;
revoke execute on function private.rate_guard() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['events','crew_posts','rides','reviews','posts','ride_requests','artist_verifications','venue_members'] loop
    if exists (select 1 from information_schema.columns where table_schema='public' and table_name=t and column_name='created_at') then
      execute format('drop trigger if exists %I on public.%I', t||'_rate', t);
      execute format('create trigger %I before insert on public.%I for each row execute function private.rate_guard()', t||'_rate', t);
    end if;
  end loop;
end $$;
