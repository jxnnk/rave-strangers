-- 037_security_audit
-- Ergebnis des Sicherheits-Checks (Dezember 2026). Kleine Lücken schließen, nichts wird gelöscht.
--  1) Profil: Stadt und Socials bekommen eine Längengrenze (sonst ließen sich riesige Werte speichern,
--     die bei allen anderen geladen und angezeigt werden).
--  2) Event: wer einen veröffentlichten Event nachträglich auf einen anderen Wiederverkaufs-Link (resale_url)
--     umstellt, muss wie bei Ticket-Link/Titel/Bild wieder durch die Prüfung (Schutz vor Phishing-Links).
--  3) Bewertung: eine Club-Bewertung (ohne Event) kann beim Bearbeiten nicht mehr zu einem anderen Club
--     verschoben werden.
--  4) Ref-Zähler (track_ref, ohne Login aufrufbar): Obergrenze pro Tag über alle Quellen, damit niemand
--     die Tabelle mit erfundenen Quellen vollschreiben kann.
-- Baut auf 017 / 027 / 031 auf. Unabhängig von 034–036.

-- 1) Profil-Längen (bestehende Daten erfüllen das, geprüft vor dem Schreiben)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_city_len') then
    alter table public.profiles add constraint profiles_city_len check (city is null or char_length(city) <= 60);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_socials_size') then
    alter table public.profiles add constraint profiles_socials_size
      check (socials is null or (jsonb_typeof(socials) = 'object' and pg_column_size(socials) <= 2000));
  end if;
end $$;

-- 2) Event-Änderungen: resale_url zählt jetzt auch als prüfpflichtige Änderung
create or replace function private.guard_event_update()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $function$
begin
  if auth.uid() is null or private.is_admin() then return new; end if;
  new.created_by := old.created_by;
  new.origin     := old.origin;
  new.venue_id   := old.venue_id;
  if current_setting('rs.rereview', true) = 'on' then
    new.status := 'pending'; return new;
  end if;
  if new.status = 'cancelled' then return new; end if;
  if old.status = 'published' and (
       new.title      is distinct from old.title
    or new.ticket_url is distinct from old.ticket_url
    or new.resale_url is distinct from old.resale_url
    or new.source_url is distinct from old.source_url
    or new.image_url  is distinct from old.image_url) then
    new.status := 'pending';
  else
    new.status := old.status;
  end if;
  return new;
end $function$;

-- 3) Bewertungen: Club und Event bleiben beim Bearbeiten fest
create or replace function private.review_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  if tg_op = 'UPDATE' then
    new.event_id := old.event_id;
    new.author := old.author;
    new.venue_id := old.venue_id;
    new.updated_at := now();
  end if;
  if new.event_id is not null then
    select venue_id into new.venue_id from public.events where id = new.event_id;
    if tg_op = 'INSERT' and (select starts_at from public.events where id = new.event_id) < now() - interval '21 days' then
      raise exception 'review_closed';
    end if;
    new.verified := exists (select 1 from public.checkins c where c.event_id = new.event_id and c.profile_id = new.author);
  else
    new.verified := false;
  end if;
  return new;
end $function$;

-- 4) Ref-Zähler mit Tages-Obergrenze über alle Quellen
create or replace function public.track_ref(p_ref text, p_event bigint default null)
returns void
language plpgsql
security definer
set search_path = public, private
as $function$
declare r text := lower(left(coalesce(p_ref,''), 40));
begin
  if r !~ '^[a-z0-9_-]{1,40}$' then return; end if;
  -- crude flood guard: max 5000 visits per source and 50000 overall per day
  if (select count(*) from private.ref_visits where ref = r and created_at > now() - interval '1 day') >= 5000 then return; end if;
  if (select count(*) from private.ref_visits where created_at > now() - interval '1 day') >= 50000 then return; end if;
  insert into private.ref_visits(ref, event_id) values (r, p_event);
end $function$;
