-- 032: Datenschutz ohne Login (Variante B, Entscheidung 30.11.2026). Ohne DROP, ohne DELETE.
--   profiles: ohne Login nur verifizierte Artists und nur öffentliche Spalten. Eingeloggt wie bisher,
--             aber Ausloggen umgeht keine Blockierung mehr.
--   reviews:  ohne Login sichtbar, aber ohne `author` (Spalten-Rechte). Durchschnitte (Rating-Views,
--             security_invoker) funktionieren weiter. Eingeloggt: Bewertungen blockierter Personen ausgeblendet.
--   follows:  nur mit Login, Blockierungen werden beachtet.
-- Apps: Web (app.js) und Flutter fragen ohne Login Bewertungen ohne author/profiles ab und zeigen keine Follower.

-- ---------- profiles ----------
alter policy p_read on public.profiles using (
  (auth.uid() is null and role = 'artist' and verified)
  or (auth.uid() is not null and not private.is_blocked_between(auth.uid(), id))
);
revoke select, insert, update, delete, truncate on public.profiles from anon;
grant select (id, handle, display_name, avatar_url, city, bio, socials, verified, role) on public.profiles to anon;

-- ---------- reviews ----------
alter policy rv_read on public.reviews using (
  auth.uid() is null or not private.is_blocked_between(auth.uid(), author)
);
revoke select, insert, update, delete, truncate on public.reviews from anon;
grant select (id, venue_id, event_id, stars, body, created_at, updated_at,
              sound, crowd, door, safety, lineup, awareness, verified) on public.reviews to anon;

-- ---------- follows ----------
alter policy f_read on public.follows using (
  auth.uid() is not null and (
    follower = auth.uid() or artist = auth.uid()
    or (not private.is_blocked_between(auth.uid(), follower)
        and not private.is_blocked_between(auth.uid(), artist))
  )
);
revoke insert, update, delete, truncate on public.follows from anon;
