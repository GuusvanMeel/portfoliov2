-- 0002_project_layout_and_pictures.sql
-- Gives every project a layout and a list of pictures (spec 006, contracts/database-change.md).
-- Applied manually in the Supabase SQL editor. Unlike 0001, this file is meant for the test AND the
-- live project. For the live project, follow the release steps in supabase/README.md.
-- It only adds: the previous version of the site keeps working. Safe to run again.

begin;

alter table public.projects
  add column if not exists layout text not null default 'landscape'
    constraint projects_layout_known check (layout in ('landscape', 'block', 'mobile')),
  add column if not exists pictures jsonb not null default '[]'::jsonb
    constraint projects_pictures_is_list check (jsonb_typeof(pictures) = 'array');

-- Existing projects keep their picture. Lists that already have pictures are left alone.
update public.projects
set pictures = jsonb_build_array(jsonb_build_object('url', btrim(imagesrc), 'description', ''))
where pictures = '[]'::jsonb
  and btrim(coalesce(imagesrc, '')) <> '';

-- The API only knows the new columns after it has read the schema again.
notify pgrst, 'reload schema';

commit;
