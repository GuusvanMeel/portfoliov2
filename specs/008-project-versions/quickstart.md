# Quickstart: Project Versions

How to see that this spec works. Details are in the [contracts](./contracts/) and the [data model](./data-model.md).

## Before you start

1. `.env.test.local` as described in `specs/002-reliable-e2e-test-db/quickstart.md`.
2. **Maintainer**: run `supabase/migrations/0003_project_versions.sql` in the SQL editor of the **test** project. Do the
   [check](./contracts/database-change.md#the-check) before and after. Then run the file a **second time**: no error, and
   the same result. After the first `npm run test:db:reset`, run it a **third time**: check 1 gives the same result before
   and after, now that there are projects with several versions.
3. No pipeline may be running: it uses the same test database.

## Automated

While building, only what belongs to the change:

```bash
npx vitest run --browser.headless features/projects features/windows
npx vitest run --browser.headless components/VersionTabs components/apps/ProjectApp features/theme
npm run build:test
npm run start:test -- -p 3100
npx cypress run --config baseUrl=http://localhost:3100 --spec "cypress/e2e/projectVersions.cy.ts,cypress/e2e/adminVersions.cy.ts"
```

Once, at the end: `npm run lint`, `npm run typecheck`, `npm run format:check`, all Vitest tests, `npm run build:test` and all
Cypress tests. Everything must pass.

## By hand, as a visitor

`npm run start:test`, at 1280 × 720:

1. Open "Seed Versions Project". Three tabs, the newest on the left and chosen.
2. Choose each version. Text, tags, time, layout, pictures and link change; the window and the tabs stay in place.
   Nothing scrolls except a long description.
3. Go to the second picture, choose another version and come back: the first picture again.
4. Choose the oldest version. Minimize, restore, drag, and go through all five styles: it stays chosen. Close and open:
   the newest again.
5. With only the keyboard: Tab to the row, arrows to the last version, Enter, Tab to the content.
6. Open "Seed Many Versions". The row is one line high, with arrows. Reach the last version with the mouse and with
   the keyboard.
7. Open "Seed Visible Project A": no tabs.
8. Compare the tabs with the originals, per style.
9. With touch simulated in the browser: choose a tab, and swipe the row of "Seed Many Versions".

## By hand, as the admin

1. Edit project A. Add an empty version and save: both versions ask for a name.
2. Fill in both names and save: a question about the empty version. Answer no, and it opens.
3. Make a copy of the older version, change one picture, move it down, save, reload. Compare the form, the list and the
   desktop.
4. Type a wrong picture address in one version, open another one, and save: the form goes back to the mistake.
5. Move a version and press Escape: the form asks first.

## The old version of the site

In a temporary worktree of `origin/master`, against the changed test database: its own complete Cypress suite passes.
Then edit "Seed Versions Project" there. In the new version, the edit is in the newest version and the older ones are
unchanged.

## Lighthouse

In the pipeline, against the scores of SC-008.

## Release

By the maintainer, in the [release order](./spec.md#release-order) of the spec.
