# Pull request: `Development` to `master`

Text for the pull request (T055). Everything below the line can be pasted.

---

## Project layouts and pictures (spec 006)

Resolves #51.

- A project opens in the layout chosen in the admin panel. The layout buttons are gone.
- A project can have several pictures, also GIFs. Visitors go through them with the mouse or the keyboard; every GIF
  can be stopped, and stands still at first for visitors who ask for less motion.
- Pictures are shown completely. A broken picture shows a message, and a project without pictures shows only text.
- In the admin panel pictures can be added, described, reordered and removed. Wrong addresses are refused at the
  picture itself, and nothing typed is lost.

## Before merging: change the live database

**Do not merge before steps 1 to 5 are done.** The new version needs the columns `layout` and `pictures`; without
them it shows no pictures and cannot save projects. Details and queries are in `supabase/README.md`.

1. [ ] `supabase/migrations/0002_project_layout_and_pictures.sql` has been run on the test database.
2. [ ] The pipeline on `Development` is green, and no Lighthouse category is lower.
3. [ ] From now until step 7: change no projects in the live admin panel.
4. [ ] Live: compare the schema and export `projects` as CSV, kept outside the repository.
5. [ ] Live: run the same migration, then the check: no rows. The live site still works.
6. [ ] Merge this pull request.
7. [ ] Open every project on the live site and save one in the admin panel.

The check:

```sql
select id, title, layout, imagesrc, pictures -> 0 ->> 'url' as first_picture
from public.projects
where layout <> 'landscape'
   or coalesce(pictures -> 0 ->> 'url', '') <> btrim(coalesce(imagesrc, ''));
```

If something goes wrong after step 6, put the previous version live again in Vercel. The database stays as it is.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
