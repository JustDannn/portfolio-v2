-- CMS content for the portfolio.
-- Access model: anyone can read published rows; only the admin can write.
-- "Admin" = a signed-in user whose app_metadata.role is 'admin'. app_metadata
-- can only be changed server-side, unlike user_metadata which users can edit.

create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Site settings (exactly one row) ─────────────────────────────────────────
create table public.site_settings (
  id           boolean primary key default true check (id),
  full_name    text not null default '',
  headline     text not null default '',
  bio          text not null default '',
  location     text,
  availability text,                                  -- e.g. 'Open for freelance'
  whatsapp     text,                                  -- digits incl. country code, e.g. 62812...
  email        text,
  resume_url   text,
  avatar_path  text,                                  -- path inside the 'media' bucket
  socials      jsonb not null default '[]'::jsonb     -- [{ "label": "GitHub", "url": "https://..." }]
               check (jsonb_typeof(socials) = 'array'),
  updated_at   timestamptz not null default now()
);
insert into public.site_settings default values;

-- ── Projects ────────────────────────────────────────────────────────────────
create table public.projects (
  id            bigint generated always as identity primary key,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null,
  summary       text not null default '',             -- one-line problem → result
  problem       text,
  solution      text,
  result        text,
  role          text,
  client        text,
  year          smallint check (year between 2000 and 2100),
  highlights    jsonb not null default '[]'::jsonb    -- [{ "value": "52", "label": "tenants" }]
                check (jsonb_typeof(highlights) = 'array'),
  cover_path    text,
  gallery_paths text[] not null default '{}',
  live_url      text,
  repo_url      text,
  featured      boolean not null default false,
  published     boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index projects_published_sort_idx on public.projects (sort_order) where published;

-- ── Tech stack ──────────────────────────────────────────────────────────────
create table public.stack_items (
  id          bigint generated always as identity primary key,
  name        text not null unique,
  category    text not null default 'tool'
              check (category in ('language', 'framework', 'database', 'data', 'design', 'tool', 'platform')),
  icon        text,                                   -- e.g. a simple-icons slug
  url         text,
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.project_stack (
  project_id    bigint not null references public.projects (id) on delete cascade,
  stack_item_id bigint not null references public.stack_items (id) on delete cascade,
  primary key (project_id, stack_item_id)
);
create index project_stack_stack_item_id_idx on public.project_stack (stack_item_id);

-- ── Experience (current job = end_date is null) ─────────────────────────────
create table public.experiences (
  id               bigint generated always as identity primary key,
  role             text not null,
  organization     text not null,
  organization_url text,
  location         text,
  employment_type  text check (employment_type in
                   ('full-time', 'part-time', 'freelance', 'contract', 'internship', 'volunteer', 'organization')),
  start_date       date not null,
  end_date         date check (end_date is null or end_date >= start_date),
  description      text not null default '',
  published        boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ── Services / packages ─────────────────────────────────────────────────────
create table public.services (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text not null default '',
  price_from  numeric(12, 0) check (price_from >= 0),  -- IDR
  price_note  text,                                    -- e.g. 'per event'
  features    text[] not null default '{}',
  published   boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── updated_at triggers ─────────────────────────────────────────────────────
create trigger set_updated_at before update on public.site_settings for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.projects      for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.stack_items   for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.experiences   for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.services      for each row execute function private.set_updated_at();

-- ── Data API access (explicit, in case new tables aren't auto-exposed) ──────
grant select on public.site_settings, public.projects, public.stack_items,
                public.project_stack, public.experiences, public.services
  to anon, authenticated;
grant insert, update, delete on public.site_settings, public.projects, public.stack_items,
                public.project_stack, public.experiences, public.services
  to authenticated;

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.site_settings enable row level security;
alter table public.projects      enable row level security;
alter table public.stack_items   enable row level security;
alter table public.project_stack enable row level security;
alter table public.experiences   enable row level security;
alter table public.services      enable row level security;

-- site_settings: public read, admin update (no insert/delete: it's one row)
create policy "Anyone reads site settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admin updates site settings" on public.site_settings
  for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Content tables: published rows are public, admin sees and edits everything.
do $$
declare t text;
begin
  foreach t in array array['projects', 'stack_items', 'experiences', 'services'] loop
    execute format($f$
      create policy "Read published or admin" on public.%1$I
        for select to anon, authenticated
        using (published or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
      create policy "Admin inserts" on public.%1$I
        for insert to authenticated
        with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
      create policy "Admin updates" on public.%1$I
        for update to authenticated
        using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
        with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
      create policy "Admin deletes" on public.%1$I
        for delete to authenticated
        using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
    $f$, t);
  end loop;
end;
$$;

-- project_stack: visible when its project is visible (projects RLS applies inside)
create policy "Read links of visible projects" on public.project_stack
  for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id));
create policy "Admin inserts" on public.project_stack
  for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admin deletes" on public.project_stack
  for delete to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ── Storage: public 'media' bucket for images, admin-only writes ────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif']);

-- Public bucket: files are readable by URL without a policy. These cover
-- listing and writing; upsert needs select + insert + update together.
create policy "Admin lists media" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admin uploads media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admin updates media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'media' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admin deletes media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
