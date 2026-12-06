-- 035_directory
-- Verzeichnis „Veranstalter, Clubs & Agenturen“ (Web #orgs) und Eventseite:
--  - Veranstalter bekommen Socials (Instagram, SoundCloud …), die Website gibt es schon.
--  - Neue Art 'agency' (Booking-Agenturen).
--  - featured_until: hervorgehobene Einträge oben im Karussell (fürs Promoter-Abo, gesetzt vom Admin).
-- Nur anlegen und ändern, keine Daten werden gelöscht. RLS bleibt wie in 024.

alter table public.organizers add column if not exists socials jsonb not null default '{}'::jsonb;
alter table public.organizers add column if not exists featured_until timestamptz;
alter table public.venues add column if not exists featured_until timestamptz;

alter table public.organizers drop constraint if exists organizers_kind_check;
alter table public.organizers add constraint organizers_kind_check
  check (kind in ('label', 'collective', 'series', 'promoter', 'festival', 'agency'));

-- organizer_list liefert jetzt auch Website, Socials und Hervorhebung (neue Spalten -> Funktion neu anlegen)
drop function if exists public.organizer_list();
create function public.organizer_list()
returns table(id bigint, name text, slug text, kind text, upcoming integer, website text, socials jsonb, featured boolean)
language sql stable security definer set search_path = public as $$
  select o.id, o.name, o.slug, o.kind,
         (select count(*)::int from event_organizers eo join events e on e.id = eo.event_id
          where eo.organizer_id = o.id and e.status = 'published' and e.starts_at > now() - interval '12 hours'),
         o.website, o.socials, coalesce(o.featured_until > now(), false)
  from organizers o order by 5 desc, o.name;
$$;
revoke execute on function public.organizer_list() from public;
grant execute on function public.organizer_list() to anon, authenticated;
