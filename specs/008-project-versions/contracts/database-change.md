# Contract: Database Change

File: `supabase/migrations/0003_project_versions.sql`. The same file is run by hand on the test database and on the
live database, after `0002`.

## What the file does

```sql
begin;

alter table public.projects
  add column if not exists version_name text not null default '',
  add column if not exists older_versions jsonb not null default '[]'::jsonb
    constraint projects_older_versions_is_list check (jsonb_typeof(older_versions) = 'array');

-- The API only knows the new columns after it has read the schema again.
notify pgrst, 'reload schema';

commit;
```

- Only adds. No existing value, column or access rule changes.
- Everything succeeds or nothing does. Running it again changes nothing. From PostgreSQL 13 on, a column that exists is
  skipped together with its rule; older versions would stop with an error, without changing anything. Not tried yet:
  the maintainer runs the file twice on the test database first.
- The old version of the site reads all columns and ignores the new ones. It writes only its own columns, and the
  defaults make adding a project work.

## The check

**1. The content is the same.** Run before and after the change; both results must be equal:

```sql
select count(*) as projects,
       md5(string_agg(md5(row(id, title, description, desktop_icon_src, tags, is_visible, duration, layout,
                              pictures, imagesrc, "Github_Link")::text), '' order by id)) as content
from public.projects;
```

**2. Every project has one version without a name.** Right after the change on the live database, this must return no
rows:

```sql
select id, title, version_name, jsonb_array_length(older_versions) as older
from public.projects
where version_name <> '' or older_versions <> '[]'::jsonb;
```

Later on it lists the projects that got a name or more versions, also those of the test seed. That is not a mistake.

## Steps for the live database

The full order is in the [spec](../spec.md#release-order). In the Supabase SQL editor of the live project:

1. Run the read-only comparison from `supabase/README.md`. `layout` and `pictures` are there, `version_name` and
   `older_versions` are not.
2. Export the table as CSV and keep the file outside the repository. Do not make a copy as a new table: that table
   would have no access rules.
3. Run check 1 and keep the result.
4. Run the migration file.
5. Run check 1 again: the same result. Run check 2: no rows.
6. Open the live site: the projects are there and open as before.

## Going back

Put the previous version live again in Vercel. The database stays as it is. The old version shows and edits the
newest version of every project. Nothing has to be repaired before the new version goes live again.
