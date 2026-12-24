# Contract: Database Change

File: `supabase/migrations/0002_project_layout_and_pictures.sql`. The same file is run by hand on the test
database and on the live database. Unlike `0001`, it is meant for both; `supabase/README.md` says so.

## What the file does

```sql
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

notify pgrst, 'reload schema';

commit;
```

- Only adds: no column, value or access rule that the old version uses is changed.
- Everything succeeds or nothing does. Safe to run again.
- The old version creates projects without the new columns; the defaults make that work.

## The check

Must return **no rows** after the change and before the release:

```sql
select id, title, layout, imagesrc, pictures -> 0 ->> 'url' as first_picture
from public.projects
where layout <> 'landscape'
   or coalesce(pictures -> 0 ->> 'url', '') <> btrim(coalesce(imagesrc, ''));
```

After the release, layouts may differ; then leave out the line with `layout <> 'landscape'`. The same goes for the
test database once it has the new seed, which uses all layouts.

A row means that a project was changed in the old admin panel after the database change. A project with an
empty list is repaired by running the file again. For one with another picture, first look which of the two is
right, then set the list by hand.

## Steps for the live database

The full order is in the [spec](../spec.md#release-order). In the Supabase SQL editor of the live project:

1. Run the read-only comparison from `supabase/README.md`. `projects` must have `imagesrc`, and no `layout` or
   `pictures` yet.
2. Export the table as CSV (Table editor → projects → Export) and keep the file outside the repository. Do not
   make a copy as a new table: that table would have no access rules.
3. Run the migration file.
4. Run the check: no rows.
5. Open the live site: the projects are there and open as before.

## Going back

Put the previous version live again in Vercel. The database stays as it is. After changes in the old admin
panel, run the check without the layout line before the new version goes live again.
