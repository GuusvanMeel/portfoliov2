# supabase/

Database schema and test seed for GuusOS.

- `migrations/` — the schema as SQL, applied **manually** in the Supabase SQL editor, in file-name order.
  - `0001` is only for new projects. The live project had this schema before the file existed.
  - `0002` and `0003` are for the test **and** the live project. They only add columns and are safe to run again.
- `seed/projects.ts` — the projects the **test** database is reset to before every end-to-end run.

The live database is never changed by tests. Tests only use the separate test project (see
`specs/002-reliable-e2e-test-db/quickstart.md`).

## Apply migrations to a new (test) project

1. Open the project in Supabase → SQL editor.
2. Paste and run each file in `migrations/`, oldest first.
3. Run `npm run test:db:reset` to create the test users and load the seed.

## Rebuild the test table

Only in the **test** project, when a migration file changed after it was applied:

```sql
drop table if exists public.projects cascade;
```

Then run every file in `migrations/` again, oldest first, and `npm run test:db:reset`.

## Change the live database (0003)

By hand, by the maintainer. The order is fixed, and each step starts only when the one before it has succeeded.
The live site keeps working during all of it. `0002` was done in the same way in December 2026.

1. **Test database**: run check 1, `0003`, and both checks. Then `0003` and the checks a second time. Do this before
   the new code is pushed to `Development`, because the pipeline needs it.
2. **Pipeline**: the full pipeline on `Development` passes.
3. **Pause**: change no projects in the live admin panel until step 7, so the copy of step 4 stays complete.
4. **Copy**: run the comparison below in the live project. `projects` must have `layout` and `pictures`, and no
   `version_name` or `older_versions` yet. Then export the table as CSV (Table editor → projects → Export) and keep the
   file outside the repository. Never make a copy as a new table: that table would have no access rules.
5. **Live database**: run check 1, `0003`, and both checks in the live project. Open the live site: the projects are
   there and open as before.
6. **Release**: check that "Allow new users to sign up" is off (Authentication → Sign In / Providers), because any
   signed-in user can read hidden projects. Then merge `Development` into `master`.
7. **Check**: open every project on the live site and save one in the admin panel. The pause is over.

When something goes wrong after step 6, put the previous version live again in Vercel. The database stays as it is.
The previous version shows and edits the newest version of every project, and nothing needs repair afterwards.

### Check 1: the content is the same

Run it before and after the change. Both results must be equal.

```sql
select count(*) as projects,
       md5(string_agg(md5(row(id, title, description, desktop_icon_src, tags, is_visible, duration, layout,
                              pictures, imagesrc, "Github_Link")::text), '' order by id)) as content
from public.projects;
```

### Check 2: every project has one version

Right after the change this must return **no rows**:

```sql
select id, title, version_name, jsonb_array_length(older_versions) as older
from public.projects
where version_name <> '' or older_versions <> '[]'::jsonb;
```

Later on it lists the projects that have a named version or more versions, also those of the test seed. That is not a
mistake.

## Compare with the live schema

Run this in the **live** project's SQL editor (read-only) and compare the result with the
migrations. Fix differences in a migration file, never in the live database. Since `0002`, `layout` (`text`, not
null, default `'landscape'`) and `pictures` (`jsonb`, not null, default `'[]'`) are part of it. After `0003` so are
`version_name` (`text`, not null, default `''`) and `older_versions` (`jsonb`, not null, default `'[]'`).

```sql
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'projects'
order by ordinal_position;

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'projects';
```
