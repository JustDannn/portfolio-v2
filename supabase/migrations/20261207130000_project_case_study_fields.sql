-- Extend projects with category ('web' | 'ds') and visual/process case-study fields.
alter table public.projects
  add column if not exists category text not null default 'web'
    check (category in ('web', 'ds')),
  add column if not exists design_process text,
  add column if not exists design_gallery_paths text[] not null default '{}',
  add column if not exists color_palette jsonb not null default '[]'::jsonb
    check (jsonb_typeof(color_palette) = 'array'),
  add column if not exists typography jsonb not null default '[]'::jsonb
    check (jsonb_typeof(typography) = 'array');

create index if not exists projects_published_category_sort_idx
  on public.projects (category, sort_order) where published;
