# Pull request: `Development` to `master`

Text for the pull request (T062). Everything below the line can be pasted.

---

## Project versions (spec 008)

Last part of issue #15, which stays open until the maintainer closes it.

- A project can have several versions, newest first. A project with two or more shows them as tabs in its window. Each
  version has its own text, tags, time, layout, pictures and source link.
- Choosing a version changes the content in the same window. Nothing moves, and the window never scrolls as a whole:
  only a long description does. Pictures of a version are loaded when it is chosen.
- The tabs follow the original tabs of all five styles. A row that is too long gets two small arrows.
- In the admin panel versions can be added, copied, renamed, moved and removed. Everything is saved at once. When
  something is wrong, the form opens that version and points at the field.

## Before merging: change the live database

**Do not merge before steps 1 to 5 are done.** The new version cannot save projects without the columns
`version_name` and `older_versions`. Details, and both checks, are in `supabase/README.md`.

1. [ ] `supabase/migrations/0003_project_versions.sql` has been run on the test database.
2. [ ] The pipeline on `Development` is green, and no Lighthouse category is lower.
3. [ ] From now until step 7: change no projects in the live admin panel.
4. [ ] Live: compare the schema and export `projects` as CSV, kept outside the repository.
5. [ ] Live: run check 1, the migration, and checks 1 and 2. Check 1 gives the same result as before, check 2 gives no
       rows, and the live site still works.
6. [ ] Live: "Allow new users to sign up" is off. Then merge this pull request.
7. [ ] Open every project on the live site and save one in the admin panel.

Check 1, before and after:

```sql
select count(*) as projects,
       md5(string_agg(md5(row(id, title, description, desktop_icon_src, tags, is_visible, duration, layout,
                              pictures, imagesrc, "Github_Link")::text), '' order by id)) as content
from public.projects;
```

Check 2, after:

```sql
select id, title, version_name, jsonb_array_length(older_versions) as older
from public.projects
where version_name <> '' or older_versions <> '[]'::jsonb;
```

If something goes wrong after step 6, put the previous version live again in Vercel. The database stays as it is.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
