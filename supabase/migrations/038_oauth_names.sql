-- 038: Anmelden mit Google / Apple
-- Google und Apple liefern den Namen als full_name bzw. name, nicht als display_name.
-- Ohne diese Änderung hießen alle neuen Konten über Google/Apple „Raver“.
-- Das Profilbild von Google wird bewusst NICHT übernommen (Datensparsamkeit), man kann es selbst hochladen.

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = public, private as $$
declare
  r text := lower(left(coalesce(new.raw_user_meta_data->>'ref',''), 40));
  n text := nullif(btrim(left(coalesce(
              new.raw_user_meta_data->>'display_name',
              new.raw_user_meta_data->>'full_name',
              new.raw_user_meta_data->>'name',
              ''), 60)), '');
begin
  insert into profiles (id, handle, display_name)
  values (new.id, 'u_' || substr(md5(new.id::text), 1, 16), coalesce(n, 'Raver'));
  if r ~ '^[a-z0-9_-]{1,40}$' then
    insert into private.signup_refs(user_id, ref) values (new.id, r) on conflict do nothing;
  end if;
  return new;
end $$;
