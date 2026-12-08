-- Wrap only the auth.jwt() call in a sub-select so Postgres evaluates it once
-- per query (initplan) instead of per row. Fixes advisor lint 0003.

alter policy "Admin updates site settings" on public.site_settings
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

do $$
declare t text;
begin
  foreach t in array array['projects', 'stack_items', 'experiences', 'services'] loop
    execute format($f$
      alter policy "Read published or admin" on public.%1$I
        using (published or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
      alter policy "Admin inserts" on public.%1$I
        with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
      alter policy "Admin updates" on public.%1$I
        using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
        with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
      alter policy "Admin deletes" on public.%1$I
        using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
    $f$, t);
  end loop;
end;
$$;

alter policy "Admin inserts" on public.project_stack
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
alter policy "Admin deletes" on public.project_stack
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

alter policy "Admin lists media" on storage.objects
  using (bucket_id = 'media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
alter policy "Admin uploads media" on storage.objects
  with check (bucket_id = 'media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
alter policy "Admin updates media" on storage.objects
  using (bucket_id = 'media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
alter policy "Admin deletes media" on storage.objects
  using (bucket_id = 'media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
