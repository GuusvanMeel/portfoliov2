# supabase/

Database schema and test seed for GuusOS.

- `migrations/` — the schema as SQL, applied **manually** in the Supabase SQL editor, in file-name order.
  - `0001` is only for new projects. The live project had this schema before the file existed.
  - `0002` is for the test **and** the live project. It only adds columns and is safe to run again.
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

## Change the live database (0002)

By hand, by the maintainer. The order is fixed, and each step starts only when the one before it has succeeded.
The live site keeps working during all of it.

1. **Test database**: run `0002` in the test project, then the check below: no rows. Do this before the new code is
   pushed to `Development`, because the pipeline needs it.
2. **Pipeline**: the full pipeline on `Development` passes.
3. **Pause**: change no projects in the live admin panel until step 7. The old version does not know the picture list.
4. **Copy**: run the comparison below in the live project. `projects` must have `imagesrc`, and no `layout` or
   `pictures` yet. Then export the table as CSV (Table editor → projects → Export) and keep the file outside the
   repository. Never make a copy as a new table: that table would have no access rules.
5. **Live database**: run `0002` in the live project, then the check: no rows. Open the live site: the projects are
   there and open as before.
6. **Release**: merge `Development` into `master`.
7. **Check**: open every project on the live site and save one in the admin panel. The pause is over.

When something goes wrong after step 6, put the previous version live again in Vercel. The database stays as it is.

### The check

```sql
select id, title, layout, imagesrc, pictures -> 0 ->> 'url' as first_picture
from public.projects
where layout <> 'landscape'
   or coalesce(pictures -> 0 ->> 'url', '') <> btrim(coalesce(imagesrc, ''));
```

It must return **no rows** right after the change. Later on, projects may have another layout, also in the seed of
the test database. Then use the check without its layout line:

```sql
select id, title, layout, imagesrc, pictures -> 0 ->> 'url' as first_picture
from public.projects
where coalesce(pictures -> 0 ->> 'url', '') <> btrim(coalesce(imagesrc, ''));
```

A row means that a project was changed by the old version after the database change. A project with an empty list is
repaired by running `0002` again. For one with another picture, first look which of the two is right, then set the
list by hand.

## Compare with the live schema

Run this in the **live** project's SQL editor (read-only) and compare the result with the
migrations. Fix differences in a migration file, never in the live database. After `0002`, `layout` (`text`, not
null, default `'landscape'`) and `pictures` (`jsonb`, not null, default `'[]'`) are part of it.

```sql
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'projects'
order by ordinal_position;

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'projects';
```
