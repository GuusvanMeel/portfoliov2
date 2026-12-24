---
description: "Task list for spec 008: project versions"
---

# Tasks: Project Versions

**Input**: Design documents from `specs/008-project-versions/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/project-window.md, contracts/admin-project-form.md, contracts/database-change.md, quickstart.md

**Tests**: Requested (FR-034 to FR-037; constitution IX). Every new or changed E2E test is sabotaged locally and logged in `specs/008-project-versions/verification.md`.

**Metrics**: every new E2E test logs its time with `logFlowMetric` (`Project: …` or `Admin: …`), like the existing tests.

**Running tests**: during the work only the tests of what changed; all tests once, in T060. E2E tests run against `npm run build:test` + `npm run start:test`, never the development server. A sabotage needs a fresh build; combine sabotages that break different tests in one build. Never two Cypress runs at the same time, and never one while a pipeline runs: they share one test database.

**Commits**: none between the tasks. Everything becomes one commit and one push in T061 (constitution 1.4.0).

**Admin panel**: no keyboard requirements and no keyboard tests (constitution 1.4.0). The existing keyboard test of the picture list stays.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to
- **Maintainer**: a step only the maintainer can do

## Phase 1: Setup

- [X] T001 Create `specs/008-project-versions/verification.md` with the sections "Local results", "Sabotage log", "Old version on the changed database", "Lighthouse baseline vs result", "Manual quickstart scenarios" and "Release". Fill in the baseline of SC-008 (run 51591018255: `/` 98 / 100 / 100 / 100, `/login` 100 / 100 / 100 / 66, `/admin` 100 / 96 / 100 / 69) and note that this run was green, so the full suite is not run again before the work

---

## Phase 2: Foundational (blocks every story)

**Purpose**: The database, types, mappers and server know versions. The site still looks and works the same.

- [X] T002 Create `supabase/migrations/0003_project_versions.sql` exactly as in `specs/008-project-versions/contracts/database-change.md`: `version_name` "`text not null default ''`" and `older_versions` "`jsonb not null default '[]'`, must be a list", in one transaction, with the reload of the schema. Start with a comment that it is meant for the test **and** the live database, comes after `0002`, and is safe to run again
- [X] T003 [P] Update `supabase/README.md`: `0003` is for both databases, the order of the release, both checks from `specs/008-project-versions/contracts/database-change.md` with the content comparison before and after, and `version_name` and `older_versions` in the comparison with the live schema
- [ ] T004 **Maintainer**: in the SQL editor of the **test** project run check 1, `supabase/migrations/0003_project_versions.sql`, and checks 1 and 2; then the file and the checks a second time. No error, the same result of check 1, and no rows from check 2. Everything that needs the test database waits for this. After T011 has loaded the seed, once more: check 1 gives the same result before and after, now with projects that have several versions (US3 scenario 3)
- [X] T005 [P] Write failing tests in `features/projects/versionNames.test.ts` for `findNameProblems`: "at most 30 characters, without spaces at the ends" (30 is accepted, 31 is `tooLong`, spaces at the ends are not counted); with two or more names an empty one or one with only spaces is `empty`; names that differ only in capitals or outer spaces are `taken`, at **each** of them; a single name may be empty but not too long; one entry per name in the same order
- [X] T006 [P] Write failing tests in `features/projects/mappers.test.ts`: row → project gives `versions = [the old columns with version_name, ...older_versions]`; a missing `version_name` or `older_versions` counts as empty, so there is one version; `null` in `description`, `duration` or `Github_Link` becomes an empty text; missing values in an older version get the defaults of today; input → row puts `versions[0]` in the old columns and `version_name`, the rest in `older_versions`, and `imagesrc` is the cover of `versions[0]`, or empty; there and back gives the same versions; `mapProjectToDisplayProject` keeps only `id`, `title`, `desktopIconSrc` and `versions`
- [X] T007 [P] Write failing tests in `features/projects/projectInput.test.ts` and `features/projects/actions.server.test.ts`. `checkProjectInput` throws for no versions, versions that are not a list, a version that is not an object, "text fields are texts, tags are a list of texts", "a choice of three" layouts, wrong pictures and every name problem, **also in an older version**; it removes outer spaces from names, keeps no unknown fields, and accepts an empty version. `createProject` and `updateProject` check the admin first, refuse every broken rule without touching data, and write the whole project with exactly one insert or update (FR-021)
- [X] T008 Create `features/projects/versionNames.ts` with `maxVersionNameLength = 30` and `findNameProblems` until T005 passes
- [X] T009 Change `features/projects/types.ts` to the types of `specs/008-project-versions/data-model.md`, then `features/projects/mappers.ts` and `features/projects/projectInput.ts`, until T006 and T007 pass. The fields of a version are no longer on `Project` itself. Keep the site working until later stories: `components/apps/ProjectApp/ProjectApp.tsx` and `app/admin/_components/ProjectListItem.tsx` read `versions[0]`; `features/projects/useProjectForm.ts` edits `versions[0]` and sends the other versions back unchanged. Adapt the test data in `ProjectApp.test.tsx`, `ProjectListItem.test.tsx`, `CreateProjectButton.test.tsx`, `ProjectFormDialog.test.tsx`, `useProjectForm.test.tsx`, `windowReducer.test.ts` and `useWindowManager.test.tsx` without dropping a check
- [X] T010 Change `supabase/seed/projects.ts` (research R9). Every row gets both new columns, because the reset inserts them all at once. Keep the five projects and add `versions` ("Seed Versions Project", visible: newest `v3` in block with two pictures of which one is a GIF, `v2` in landscape without pictures, `v1` in mobile with one tall picture; name, description, tags, time and source link all differ, and the description of `v3` is longer than its box) and `manyVersions` ("Seed Many Versions" with a title of 40 characters in total, visible: ten versions with unique names of exactly 30 characters; the first four are block, mobile, landscape and without pictures, each with 12 tags of 15 characters and a description of 4,000 letters, for FR-005a; the rest is short and without pictures). Give `hidden` an older version with a name, a description and a picture description that no other project has
- [X] T011 After T004: run `npm run test:db:reset` (it answers `Seeded 7 projects, 2 test users`) and `npm run build:test`, open the desktop at 1280 × 720 and check that no icon is below a window that opens at the start (plan, Risks). Then run `cypress/e2e/desktop.cy.ts`, `cypress/e2e/projectPictures.cy.ts`, `cypress/e2e/admin.cy.ts` and `cypress/e2e/adminPictures.cy.ts`. When icons are covered, change the seed, not the desktop

**Checkpoint**: `npm run typecheck`, `npm run lint` and the tests above pass. Visitors and the admin see no difference except two more test projects.

---

## Phase 3: User Story 1 — Choose a version of a project (P1) 🎯 MVP

**Goal**: A project window has tabs for its versions and shows the chosen one, without moving and without scrolling as a whole.
**Independent test**: Open the test project with several versions, choose each version with the mouse and with only the keyboard, and compare the window with the content of that version.

- [X] T012 [P] [US1] Write failing tests for `show-version` in `features/windows/windowReducer.test.ts`: `versionIndex` is 0 for every new window; the action "sets `versionIndex` and puts `pictureIndex` at 0"; the same version again returns the same state; only that window changes, not the active window or the order; "`focus`, `move`, `minimize` keep both"; closing and opening again starts at 0. Add one test through `showVersion` in `features/windows/useWindowManager.test.tsx`
- [X] T013 [US1] Implement `versionIndex` and `show-version` in `features/windows/types.ts`, `features/windows/windowReducer.ts` and `features/windows/useWindowManager.ts`, and pass `showVersion` through `features/windows/appDefinitions.tsx` and `components/Desktop/Desktop.tsx`. T012 passes
- [X] T014 [P] [US1] Write failing tests in `components/ProjectVersion/ProjectVersion.test.tsx`, with the layout tests that move over from `ProjectApp.test.tsx`: each layout, and the one without pictures, shows title, text, tags, time and link; at the size of the content area (756 × 518: the smallest of the five styles, Windows 7, minus the tabs and the page) the content does not scroll in any layout with 12 tags of 15 characters, a title of 40 characters and 4,000 letters, and only `[data-cy="description"]` does; that box is a Tab stop with a name when it scrolls, and none when it does not; empty fields look as they do today
- [X] T015 [US1] Create `components/ProjectVersion/ProjectVersion.tsx` and `ProjectVersion.module.css` from the layouts of `components/apps/ProjectApp/ProjectApp.tsx` until T014 passes (research R4): it fills the height it gets, the description takes the height that is left and scrolls in its own box, and in the block layout the tags, time and link stand next to the picture. Picture areas keep their shape and size
- [X] T016 [US1] Add the group `versions` (`row`, `tab`, `tabChosen`, `page`, `arrow`) and the metrics `--version-tab-height` ("at most 27 px"), `--version-tab-padding`, `--version-tab-gap`, `--version-list-margin` and `--version-page-padding` ("at most 8 px and 1 px of border") to `features/theme/types.ts`, to all five files in `features/theme/themes/`, and as rows to the tables of `docs/style-core.md`, so `features/theme/styleCore.server.test.ts` passes. Simple but readable tabs for now, with a clear chosen, hover and focus state; US5 matches them to the originals
- [X] T017 [P] [US1] Write failing tests in `components/VersionTabs/VersionTabs.test.tsx`: roles `tablist`, `tab` and `tabpanel`; the row is named "Versions of {title}" and the panel after the chosen tab; `aria-selected` on the chosen one only, also right after choosing; click, Enter and Space call `onChoose` once and keep the focus; Left and Right move the focus, stop at the ends and choose nothing; Tab enters at the chosen version and leaves with the next Tab, also after moving along the row without choosing; no arrow key reaches the picture or the window; names are complete and on one line
- [X] T018 [US1] Create `components/VersionTabs/VersionTabs.tsx` and `VersionTabs.module.css` until T017 passes (research R5): real buttons, one Tab stop, focus with `preventScroll`, looks from `versions.*`, and `versionsOf` in `apps.project` of `content/en.ts`
- [X] T019 [US1] Write failing tests in `components/apps/ProjectApp/ProjectApp.test.tsx`: one version has no row and no empty space for it; with several, the newest is on the left and the content belongs to `versionIndex`; choosing calls `onVersionChange`; another version starts at the top of its description, also when it was shown before; no picture of another version is in the page, before and after moving the focus along the row; a picture of the version that was left, that loads late, is never shown; a GIF of a version that is chosen again starts as the first time
- [X] T020 [US1] Rewrite `components/apps/ProjectApp/ProjectApp.tsx` and `ProjectApp.module.css` until T019 passes: only `ProjectVersion` with one version, otherwise `VersionTabs` around `ProjectVersion` with `key={versionIndex}` (research R2)
- [X] T021 [US1] Create `cypress/support/versions.ts` with helpers for the row, a tab by name, the chosen tab and the description, using the markers of `specs/008-project-versions/contracts/project-window.md`. Create `cypress/e2e/projectVersions.cy.ts` with: "shows the content of each version, chosen with the mouse"; "chooses versions with only the keyboard"; "keeps the window and the tabs in place in every layout" (0 px, also without pictures); "starts a version at its first picture and at the top of its text"; "keeps the version of each window until it is closed" (two windows, minimize, move, another style, close and open); "loads no pictures of a version before it is chosen" (also not while moving along the row); "shows no tabs for one version"; "drags the window by its title bar, not by the tabs"
- [X] T022 [US1] Add "never scrolls as a whole, in every layout and style" to `cypress/e2e/projectVersions.cy.ts`: at 1280 × 720, for five styles, the first four versions of `manyVersions` (12 tags, long description, each layout) and projects A, B, C and the one without pictures. The window fits between the free spaces of 40 px at the top and bottom
- [X] T023 [US1] Extend "does not send the pictures of hidden projects with the desktop" in `cypress/e2e/projectPictures.cy.ts`: the page has the text of the older versions of `versions`, and nothing of the older version of `hidden`, as a visitor and signed in. A request without signing in to the database itself, with the public key of the test project through `cypress.config.ts`, returns no row for `hidden` (FR-030)
- [X] T024 [US1] Sabotage T021 to T023: always show `versions[0]`; let the arrow keys do nothing; put the row below the title; leave the `key` and the reset of the picture out; keep the version in `ProjectApp` instead of the window; draw all versions; always draw the row; make the row a drag handle; give the description a fixed height; load all projects for the desktop, and make `hidden` visible for the database request. Confirm each intended failure, restore, and log it in `specs/008-project-versions/verification.md`

**Checkpoint**: visitors can choose versions. Only the seed has them.

---

## Phase 4: User Story 2 — Manage the versions of a project (P1)

**Goal**: The admin adds, copies, renames, orders and removes versions, and saves everything at once.
**Independent test**: Give a project with one version two more, one empty and one as a copy. Rename, reorder and remove versions, save, reload, and compare the form, the admin list and the project window.

- [X] T025 [P] [US2] Write failing tests in `features/projects/projectDraft.test.ts` for `createDraft`, `addEmptyVersion`, `copyVersion`, `moveVersion`, `removeVersion`, `changeVersion`, `toInput` and `hasSameContent`: a new version is on top with an empty name; an empty one has the layout landscape; a copy has the content of the draft at that moment, new keys for itself and its pictures, and changes nothing else when it changes; moving does nothing at the ends; the only version cannot be removed; `toInput` gives clean names, tags and pictures in order; adding and removing, or moving there and back, counts as no change
- [X] T026 [US2] Create `features/projects/projectDraft.ts` with the pure functions of `specs/008-project-versions/contracts/admin-project-form.md` until T025 passes
- [X] T027 [P] [US2] Change `features/projects/useProjectForm.test.tsx` and let it fail: the newest version is open at first; the picture functions work on the open version; a new version is opened; moving does not change which one is open; after removing the open one, "the version that takes its place" opens, or the one above it when it was the last; opening another version loses nothing and is no change; saving sends all versions at once; after a failed save everything is still there
- [X] T028 [US2] Rewrite `features/projects/useProjectForm.ts` around the draft and the key of the open version until T027 passes
- [X] T029 [P] [US2] Write failing tests in `app/admin/_components/ProjectFormDialog.test.tsx`: shared fields once; the list with the newest on top, which one is open, "Newest: visitors see this first" on the first only, and "Version without a name"; add, copy, move, rename and remove; remove asks and names the version, and no changes nothing; with one version, remove, up and down are disabled; button names contain the name of the version, or its place
- [X] T030 [US2] Create `app/admin/_components/VersionListField.tsx` with `VersionListField.module.css` and `app/admin/_components/VersionFields.tsx`, and use them in `app/admin/_components/ProjectFormDialog.tsx` and `PictureListField.tsx` until T029 passes, with the markers of the contract, the existing field names, and texts in `admin.form` of `content/en.ts`. The name field shows how long a name may be, and has no `maxLength` (research R8)
- [X] T031 [P] [US2] Add failing tests to `app/admin/_components/ProjectListItem.test.tsx`, in list and grid view: "3 versions" with three and nothing with one; picture, text, tags and link are those of the newest; the neutral symbol when the newest has no pictures and an older one does
- [X] T032 [US2] Show the number of versions in `app/admin/_components/ProjectListItem.tsx`, with `admin.item` texts in `content/en.ts`. T031 passes
- [X] T033 [US2] Add helpers for versions to `cypress/support/admin.ts` and create `cypress/e2e/adminVersions.cy.ts` with: "adds an empty version and a copy, and shows them on the desktop" (create, change the copy, save, reload, compare the form, the list and the project window; the original is unchanged); "renames, moves and removes versions" (the confirmation with both answers; the order after reloading; the project opens with the version now on top); "cannot remove the only version"; "keeps what is typed when another version is opened"; "shows the number of versions and the cover of the newest"
- [X] T034 [US2] Sabotage T033: send only the newest version when saving; let a copy share its pictures with the original; ignore the answer no; allow removing the only version; throw away the draft when another version opens; show the cover of the oldest. Confirm each intended failure, restore, and log it in `specs/008-project-versions/verification.md`

**Checkpoint**: versions can be made and shown.

---

## Phase 5: User Story 3 — Existing projects survive the change (P1)

**Goal**: The old version of the site works on the changed database, before the release and after going back.
**Independent test**: Do the database change on a database with projects made by the old version of the site, check that the old version still works on it, then start the new one and compare every project.

- [X] T035 [US3] Check with `git fetch` and `git log` that `origin/master` is what is live now. Make a temporary worktree of it in the scratchpad folder, install with `npm ci`, and copy `.env.test.local`. Run its complete Cypress suite against the changed test database; it uses its own seed. Record the result in `specs/008-project-versions/verification.md`
- [X] T036 [US3] Compare the content before and after: with the projects the old version left in the test database, open the new version and check that each has one version without a name and exactly the same content (FR-027). Then `npm run test:db:reset` with the new seed, start the old version, and check that it shows the newest version of "Seed Versions Project". Edit its text there, add a project and delete one. In the new version, the edit is in the newest version, the older versions and all names are unchanged, and the added project has one version without a name (FR-029). Record it in `specs/008-project-versions/verification.md`
- [X] T037 [US3] Remove the temporary worktree including its `.env.test.local`, stop its server, and reset the test database with `npm run test:db:reset`

**Checkpoint**: the release and going back are safe.

---

## Phase 6: User Story 4 — Mistakes are shown where they are (P1)

**Goal**: The form opens the version with the mistake, and nothing is lost.
**Independent test**: Make a mistake in one version, open another one, and save.

- [X] T038 [P] [US4] Add failing tests to `features/projects/projectDraft.test.ts` for `findProblems` (names and picture addresses of all versions, by key) and `findEmptyVersions` ("no description, no pictures", only with two or more versions; spaces count as empty; a version with only tags is empty)
- [X] T039 [P] [US4] Add failing tests to `features/projects/useProjectForm.test.tsx` and `app/admin/_components/ProjectFormDialog.test.tsx` for the table "Saving" of `specs/008-project-versions/contracts/admin-project-form.md`: a mistake in the title goes first; the topmost version with a mistake opens, with the cursor in its first wrong field, name before pictures; every message of the contract; the list marks each version with a mistake; correcting one of two equal names takes away both messages; mistakes come before the question about empty versions; one question names all empty versions; no sends nothing and opens the topmost empty one; yes saves; one version is never asked about; Escape and the close button ask when versions were added, removed, moved, renamed or changed, and not when that was undone or when another version was only opened
- [X] T040 [US4] Implement this in `features/projects/projectDraft.ts`, `features/projects/useProjectForm.ts`, `app/admin/_components/ProjectFormDialog.tsx`, `VersionListField.tsx` and `VersionFields.tsx`, with the texts of the contract in `content/en.ts`, until T038 and T039 pass
- [X] T041 [US4] Add to `cypress/e2e/adminVersions.cy.ts`: "opens the version with a mistake" (a wrong address in a version that is not open; missing, equal and too long names; mistakes in two versions; nothing is sent; everything typed is kept); "asks before saving an empty version" (both answers); "keeps every version after a failed save"; "asks before closing when only versions were changed"
- [X] T042 [US4] Sabotage T041: do not open the version with the mistake; skip the name check in the form; never ask about empty versions, and separately ignore the answer no; put the first draft back after a failed save; leave versions out of the comparison for unsaved changes. Confirm each intended failure, restore, and log it in `specs/008-project-versions/verification.md`

**Checkpoint**: all P1 stories work.

---

## Phase 7: User Story 5 — Version buttons that belong to the system (P2)

**Goal**: In each style the version row looks like the tabs of that system.
**Independent test**: Open the project with several versions in each of the five styles and compare the version row with pictures of the original control.

- [X] T043 [P] [US5] Match `versions.*` in `features/theme/themes/win98.ts` and `features/theme/themes/winXp.ts` to the sources in research R3: Windows 98 with the chosen tab 2 px higher and wider and joined to the page; Windows XP with the orange top on the chosen and the hovered tab
- [X] T044 [P] [US5] Match `versions.*` in `features/theme/themes/win7.ts` to its source in research R3
- [X] T045 [P] [US5] Match `versions.*` in `features/theme/themes/classicMac.ts` to figure 2-30 of the source in research R3: slanted folder tabs on the left, the chosen one light like the page and the others darker. The colour behind a name is a background of the tab itself, because the contrast test only sees the tab and the elements around it
- [X] T046 [P] [US5] Match `versions.*` in `features/theme/themes/macOsX.ts` by eye: gel tabs in the middle, the chosen one blue. First look once more for a source, and note in research R3 of `specs/008-project-versions/research.md` what was found
- [X] T047 [US5] Complete `docs/style-core.md`: purpose and states of each part, and per reference sheet the original control, its source and what differs on purpose (the row arrows on the Mac styles, choosing with Enter instead of the arrow keys, and Mac OS X matched by eye when no source was found)
- [X] T048 [US5] Add to `cypress/e2e/projectVersions.cy.ts`: "looks chosen, pointed at and focused in every style, and stays readable" (the four states differ, the chosen one differs in more than colour, and the contrast is 4.5:1 for normal, chosen and hover, with the helper of `cypress/support/contrast.ts`; the row arrows follow in T053). Cypress has no real hover, so create `cypress/support/hover.ts`, which moves the mouse through the debugging protocol of the browser. Run "never scrolls as a whole" again
- [X] T049 [US5] Sabotage T048: the chosen tab like the others; the chosen tab with only another colour; light grey names in one style. Also remove one part from one style and see `npm run typecheck` name it, and remove one row from `docs/style-core.md` and see its test name it. Restore, and log it in `specs/008-project-versions/verification.md`

**Checkpoint**: the tabs look right in every style; the maintainer still judges the look in T059.

---

## Phase 8: User Story 6 — Many or long names (P2)

**Goal**: Every version stays reachable when the names do not fit.
**Independent test**: Open a project with ten versions with names of the maximum length and choose the first and the last, with the mouse and with only the keyboard.

- [X] T050 [P] [US6] Write failing tests in `hooks/useRowScroll.test.tsx`: `overflows` only when the names do not fit, decided with the full width, so it never switches on and off by itself; `canGoBack` and `canGoForward` at both ends; `go` brings the next hidden button completely into view; `reveal` scrolls only the row and nothing around it; everything follows a change of size
- [X] T051 [US6] Create `hooks/useRowScroll.ts` until T050 passes (research R6)
- [X] T052 [US6] Add failing tests to `components/VersionTabs/VersionTabs.test.tsx` and then use the hook in `components/VersionTabs/VersionTabs.tsx` and `VersionTabs.module.css`: row arrows only when needed, with the glyphs `previous` and `next`; the one without more on its side is disabled; an arrow chooses nothing, is no Tab stop and is not read out; the focused and the chosen version come completely into view, also when the row appears and when its size changes; with tabs in the middle the first one stays reachable
- [X] T053 [US6] Add to `cypress/e2e/projectVersions.cy.ts`: "reaches every one of ten long names in every style" (one line, complete names, nothing outside the window, first and last with the mouse and with only the keyboard, the arrow at the end disabled, no arrows for the project with three versions) and readable row arrows, and "brings the chosen version into view after another style"
- [X] T054 [US6] Sabotage T053: never show the arrows; let the names wrap; do not bring the focused tab into view; do not follow a change of size; light grey arrows in one style. Confirm each intended failure, restore, and log it in `specs/008-project-versions/verification.md`

**Checkpoint**: all stories work.

---

## Phase 9: Polish & Close-out

- [X] T055 [P] Search `components/`, `features/`, `app/`, `content/` and `cypress/` for leftovers (unused styles in `components/apps/ProjectApp/ProjectApp.module.css`, texts nobody uses, visible texts outside `content/en.ts`, checks on the name of a style) and remove them
- [X] T056 [P] Update the list of tested flows in the Cypress summary step of `.github/workflows/main.yml`
- [X] T057 [P] Update `README.md` (new folders and hook, versions in the test table, `0003`, and no SonarQube in the pipeline any more) and `docs/backlog.md` (spec 008 is built; #15 has nothing left to do but stays open until the maintainer approves closing it; #42 names the columns of the newest version; the recommended order and the "Suggested spec" of #15 give the right number)
- [X] T058 Walk through the manual scenarios of `specs/008-project-versions/quickstart.md`, also with touch simulated in the browser (choose a tab, swipe the row of ten), and run Lighthouse locally against the test database. Note the results in `specs/008-project-versions/verification.md`, and say what the maintainer still has to try
- [X] T059 **Maintainer**: on the local site, before the last checks: look at the tabs in all five styles, and at a block project with one version, which looks a little different now. Time adding a version as a copy with one changed picture: less than 2 minutes (SC-005). Note the results in `specs/008-project-versions/verification.md`
- [X] T060 Run `npm run typecheck`, `npm run lint`, `npm run format:check` and all Vitest tests, then `npm run build:test` with the full Cypress suite, once. All pass. Record the numbers in `specs/008-project-versions/verification.md`
- [X] T061 After T059 and T060: check that `origin/Development` has nothing new, fold the two local commits with only the spec (dded5cf and 7d9ed61, never pushed) into **one commit** with everything, and push once to `Development`. The pipeline in `.github/workflows/main.yml` is green. Compare its Lighthouse scores with SC-008 in `specs/008-project-versions/verification.md`; none is lower
- [X] T062 Write `specs/008-project-versions/pull-request.md` with the release steps, the migration and both checks, without words that close #15 by themselves (FR-040). Open the pull request from `Development` to `master` only when the maintainer says so
- [ ] T063 **Maintainer**: follow steps 3 to 7 of the release order in `specs/008-project-versions/spec.md`: pause, CSV copy, the change and checks on the live database, sign-ups off in the live Supabase project, merge, check of the live site. Record each step in `specs/008-project-versions/verification.md`
- [ ] T064 With the maintainer's approval of the text, update and close issue #15, and set the status in `specs/008-project-versions/spec.md` to Implemented

---

## Dependencies & Execution Order

- Setup (T001) → Foundational (T002–T011) → stories → Polish.
- **T004 waits for the maintainer.** Code and component tests can go on; the seed reset, E2E tests and sabotages cannot.
- **US1** needs Foundational only.
- **US2** needs Foundational only for its code. T033 looks at the result in the project window, so it comes after US1.
- **US3** needs US1 for comparing the content. It needs T004, and no other Cypress run at the same time.
- **US4** needs US2: the same form.
- **US5** and **US6** need US1. They share `VersionTabs`, the parts of a style and `projectVersions.cy.ts`, so do them one after the other.
- Within a story: component tests → code → E2E tests → sabotage.
- T058 → T059 → T060 → T061 → T062 → T063 → T064.

## Parallel Opportunities

- Foundational: T003, T005, T006 and T007 next to T002.
- US1: T012, T014 and T017. T019 comes after T015: both change `ProjectApp.test.tsx`.
- US2: T025, T027, T029 and T031. The code of US2 can be written next to US1, except for its E2E tests.
- US4: T038 and T039.
- US5: T043, T044, T045 and T046, one per file.
- US6: T050 while US5 is finished.
- Polish: T055, T056 and T057.

### Example: User Story 1

```text
Task: "T012 Failing tests for show-version in features/windows/windowReducer.test.ts"
Task: "T014 Failing tests in components/ProjectVersion/ProjectVersion.test.tsx"
Task: "T017 Failing tests in components/VersionTabs/VersionTabs.test.tsx"
```

## Implementation Strategy

1. **MVP**: Foundational and US1. Visitors can choose versions, shown with the seed.
2. **Then** US2 and US4 together: the form is only safe to use when it shows mistakes in every version.
3. **US3** as soon as the project window works, because a problem there would change the way versions are stored.
4. **US5 and US6** finish the look and the safety net for long names.
5. **One commit, one push and one release** for the whole spec.
