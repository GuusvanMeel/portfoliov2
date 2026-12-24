---
description: "Task list for spec 006: project layouts and pictures"
---

# Tasks: Project Layouts and Pictures

**Input**: Design documents from `specs/006-project-pictures/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/project-window.md, contracts/admin-project-form.md, contracts/database-change.md, quickstart.md

**Tests**: Requested (FR-030 to FR-033; constitution IX). Every new or changed E2E test is sabotaged locally and logged in `specs/006-project-pictures/verification.md`.

**Metrics**: every new E2E test logs its time with `logFlowMetric` (`Project: …` or `Admin: …`), like the existing tests.

**Running tests**: E2E tests always run against `npm run build:test` + `npm run start:test`, never the development server. A sabotage needs a fresh build; combine sabotages that break different tests in one build. Lint, types and component tests may run at the same time. Two Cypress runs may not: they share and reset one test database.

**Where the work lands**: directly on `Development` (constitution 1.3.0), as small local commits and one push at the end.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to
- **Maintainer**: a step only the maintainer can do

## Phase 1: Setup

- [X] T001 Create `specs/006-project-pictures/verification.md` with the sections "Local results", "Sabotage log", "Old version on the changed database", "Lighthouse baseline vs result", "Manual quickstart scenarios" and "Release"
- [X] T002 Record the baseline in `specs/006-project-pictures/verification.md`: the Lighthouse scores of spec 005 (home 98 / 100 / 100 / 100, /login 100 / 100 / 100 / 66, /admin 100 / 96 / 100 / 69), and a local run of `npm run test:components` and the full Cypress suite, all green before the first code change

---

## Phase 2: Foundational (blocks every story)

**Purpose**: The database, the types and the address check know layouts and picture lists. The site still looks the same.

- [X] T003 Create `supabase/migrations/0002_project_layout_and_pictures.sql` exactly as in `specs/006-project-pictures/contracts/database-change.md`: `layout` "required, default `landscape`, only `landscape`, `block` or `mobile`"; `pictures` "required, default an empty list, must be a list"; the fill step for empty lists only; everything in one transaction. Start with a comment that it is meant for the test **and** the live database and is safe to run again
- [X] T004 [P] Update `supabase/README.md`: `0001` is only for new projects and `0002` is for both databases; the release order of the spec; the check, also in its form for after the release; export as CSV and never copy to a new table; add `layout` and `pictures` to the comparison with the live schema
- [X] T005 **Maintainer**: run `supabase/migrations/0002_project_layout_and_pictures.sql` in the SQL editor of the **test** project, and then the check from `specs/006-project-pictures/contracts/database-change.md` (no rows). Everything that needs the test database from T010 on waits for this
- [X] T006 [P] Write failing tests in `features/images/pictureAddress.test.ts` for `findPictureProblem` and `isGif`: "empty address" gives `empty`; "not a web address, or not `https`" gives `invalid`; "host not in `pictureHosts()`, or a port or user name in it" gives `notAllowed`, also for a host that only starts or ends with an allowed one; Cloudinary and the connected Supabase host are accepted; `.gif` counts in small and capital letters and with something after `?` or `#`, but not in the middle of a path or in the query
- [X] T007 Create `config/pictureHosts.ts` (Cloudinary, plus the host from `NEXT_PUBLIC_SUPABASE_URL` with today's fallback; guard for a missing `process` like `features/images/imageUrls.ts`), use it for `remotePatterns` in `next.config.ts` with a relative import (research R4), and create `features/images/pictureAddress.ts` until T006 passes. Check with `npm run build` that the configuration loads
- [X] T008 [P] Write failing tests: in `features/projects/mappers.test.ts` rows with and without `layout` and `pictures` (missing gives `landscape` and an empty list), and app → row with `imagesrc` "always the `url` of the first picture, or empty"; in a new `features/projects/projectInput.test.ts` that outer spaces are removed, problems come back in the order of the pictures, "the same address twice" is accepted, and `checkProjectInput` throws for "unknown layout, or pictures that are not a list", for a picture that is not an object with texts, and for every address problem, and keeps only `url` and `description`; in `features/projects/actions.server.test.ts` that `createProject` and `updateProject` refuse a wrong layout or address without touching data, and check the admin first
- [X] T009 In `features/projects/types.ts` add `projectLayouts`, `ProjectLayout` and `ProjectPicture`, and change the four types as in `specs/006-project-pictures/data-model.md` (`imageSrc` goes). Update `features/projects/mappers.ts`, create `features/projects/projectInput.ts`, and call `checkProjectInput` after `requireAdmin` in `features/projects/actions.ts` until T008 passes. Keep the site working until later stories: `components/apps/ProjectApp/ProjectApp.tsx` shows the first picture, or none; `app/admin/_components/ProjectListItem.tsx` uses the first picture as the cover (FR-018); the single field in `app/admin/_components/ProjectFormDialog.tsx` reads and writes a list of at most one picture. Adapt the test data in `ProjectListItem.test.tsx`, `CreateProjectButton.test.tsx`, `ProjectApp.test.tsx`, `windowReducer.test.ts` and `useWindowManager.test.tsx` without dropping a check
- [X] T010 Change `supabase/seed/projects.ts` to the five projects of the seed table in `specs/006-project-pictures/data-model.md`, with real addresses (research R10) and `imagesrc` filled with the cover. Keep the names `visibleA`, `visibleB` and `hidden`, add `visibleC` and `withoutPictures`, and give the picture of `hidden` a description that no other project has. After T005, `npm run test:db:reset` answers `Seeded 5 projects, 2 test users`
- [X] T011 [P] Add small fixtures in `cypress/fixtures/pictures/`: a wide, a tall and a small (96 × 64) picture, and `frames.gif` with four frames of one colour each, red first. Create `cypress/support/pictures.ts` with helpers that answer picture requests to Cloudinary from the fixtures and count them, make one address fail, simulate less motion by replacing `matchMedia` before the page loads, and find the elements in `specs/006-project-pictures/contracts/project-window.md`

**Checkpoint**: `npm run typecheck`, `npm run lint`, `npm run test:components` and the existing Cypress suite pass. Visitors see no difference yet.

---

## Phase 3: User Story 1 — Open a project in the layout that fits (P1) 🎯 MVP

**Goal**: A project opens in the layout chosen in the admin panel, and the layout buttons are gone.
**Independent test**: Give three projects a different layout in the admin panel, open each one on the desktop, and check the layout and that the buttons are gone.

- [X] T012 [P] [US1] Change `components/apps/ProjectApp/ProjectApp.test.tsx` and let it fail: for each of the three layouts the window shows that layout (`data-layout`) from the start with title, text, tags and picture, and there is no layout button. This replaces "switches to the %s layout" (FR-032)
- [X] T013 [US1] In `components/apps/ProjectApp/ProjectApp.tsx` take the layout from the project, remove the buttons and their state, and add `data-cy="project"` and `data-layout`. Remove their styles from `ProjectApp.module.css` and `layoutLandscape`, `layoutBlock` and `layoutMobile` from the `apps.project` texts in `content/en.ts`. T012 passes
- [X] T014 [US1] Add the layout choice (`[name="layout"]`) to `app/admin/_components/ProjectFormDialog.tsx`: the saved layout, `landscape` for a new project, built from `projectLayouts`, with texts in `admin.form` of `content/en.ts`. Create `app/admin/_components/ProjectFormDialog.test.tsx` with tests for both starting values and for the layout that is sent when saving
- [X] T015 [US1] Create `cypress/e2e/projectPictures.cy.ts` with "opens each project in its own layout" (seed projects A, B and C; the picture area has the shape 16:9, 1:1 or 9:16; no layout buttons) and "does not send the pictures of hidden projects with the desktop" (as a visitor and as a signed-in user: the page the server sends has the pictures of project A, and not the description of the hidden one; FR-024), and `cypress/e2e/adminPictures.cy.ts` with "keeps a chosen layout after a reload and uses it on the desktop"
- [X] T016 [US1] Sabotage T015 (always landscape in the window; put the buttons back; do not send the layout when saving; load all projects for the desktop), confirm each intended failure, restore, and log it in `specs/006-project-pictures/verification.md`

**Checkpoint**: #51 is solved, also with one picture per project.

---

## Phase 4: User Story 2 — Browse the pictures of a project (P1)

**Goal**: A project with several pictures has a carousel for mouse and keyboard, and the rest of the window stays still.
**Independent test**: Open the test project with several pictures and go through all of them in both directions, once with the mouse and once with the keyboard.

- [X] T017 [P] [US2] Write failing tests for `show-picture` in `features/windows/windowReducer.test.ts`: a project window starts at 0; the action changes only that window, and not the active window or the stacking order; the index is "kept by minimize, focus and move; gone on close". Add one test through `showPicture` in `features/windows/useWindowManager.test.tsx`
- [X] T018 [US2] Implement `pictureIndex` and `show-picture` in `features/windows/types.ts`, `windowReducer.ts` and `useWindowManager.ts`, and give `render` in `features/windows/appDefinitions.tsx` its second argument `{ showPicture }`, passed on by `components/Desktop/Desktop.tsx`. T017 passes
- [X] T019 [P] [US2] Add `project.pictureBar` to `features/theme/types.ts` and to `features/theme/themes/win98.ts`, `winXp.ts` and `classicMac.ts`, in the style of each system and with a contrast of at least 4.5:1 for the text (FR-012)
- [X] T020 [P] [US2] Write failing tests in `components/ProjectPicture/ProjectPicture.test.tsx` for still pictures, with real image data: a picture larger than the area is completely visible and one smaller than the area is drawn at its real size, both in the middle (read from pixels of a screenshot, not from the CSS); the `label` is its accessible name; `active` false hides it but does load it; `onSettled` is called once with `ready` or `failed`; an address that is not allowed fails without a request
- [X] T021 [US2] Create `components/ProjectPicture/ProjectPicture.tsx` and `ProjectPicture.module.css` for still pictures: `next/image` with `unoptimized`, `fill` and `loading="eager"`, and `object-fit: scale-down` (research R5 and R6), with the markers of the contract. T020 passes
- [X] T022 [P] [US2] Write failing tests in `components/PictureCarousel/PictureCarousel.test.tsx`: one picture has no controls; several start with "1 / 5" and wrap around in both directions; click, Enter, Space, Left and Right call `onIndexChange` once and keep the focus; arrow keys do nothing when the focus is elsewhere; time passing changes nothing; only the current picture is in the page until it has settled, after that also the next one, never more, also when the current one fails; the names and the announcement follow the table in `specs/006-project-pictures/contracts/project-window.md`, and nothing is announced when the window opens; the picture area and the bar keep their place and size for pictures of different shapes; choosing next several times before anything has loaded ends at the right picture and position, also when an earlier picture finishes later; while a slow picture loads, the area keeps its size and the previous picture is not visible with the new position; with 20 pictures all are reachable and the bar keeps its size at "20 / 20"; the bar has the classes of each theme
- [X] T023 [US2] Create `components/PictureCarousel/PictureCarousel.tsx` and `PictureCarousel.module.css` until T022 passes: the picture area with today's shapes, the bar with fixed places (research R9), and texts in `apps.project` of `content/en.ts`. Use it in `components/apps/ProjectApp/ProjectApp.tsx` with `pictureIndex` and `onPictureChange`, and move the picture styles out of `ProjectApp.module.css`
- [X] T024 [US2] Add to `cypress/e2e/projectPictures.cy.ts`: "goes through all pictures with the mouse"; "goes through all pictures with only the keyboard" (`cy.press`, focus stays on the button); "keeps everything in place for pictures of different shapes" (controls, text and window move 0 px); "shows one picture without controls"; "keeps the picture of each of two windows" (also after minimizing and a theme change), and starts at the first after closing; "loads pictures only when they are needed" (none with the desktop, two when a project opens, and one more per step); "drags a window with a carousel by its title bar, and not by its picture or controls"; "has readable controls in every theme" (the colour of the position and of the button symbols against every colour of the background behind them, also of a gradient: at least 4.5:1)
- [X] T025 [US2] Sabotage T024 (stop at the last picture; ignore the arrow keys; move the focus away; let the picture decide the height of the area; keep the index in the component; load all pictures at once; load the pictures with the desktop; make the bar part of the title bar; give the position a light grey colour in one theme), confirm each intended failure, restore, and log it in `specs/006-project-pictures/verification.md`

**Checkpoint**: several pictures work with the seed. A GIF simply plays, without a button; that comes in US5.

---

## Phase 5: User Story 3 — Manage the pictures of a project (P1)

**Goal**: The admin adds, removes and reorders pictures with previews, gets a clear message at a wrong address, and never loses typed text by accident.
**Independent test**: Add three pictures to a project, change their order, remove one, save, reload, and compare the form, the admin list and the desktop.

- [X] T026 [P] [US3] Write failing tests in `features/projects/useProjectForm.test.tsx` for the functions in `specs/006-project-pictures/contracts/admin-project-form.md`: adding, changing, moving (nothing at the ends) and removing; keys stay with their picture; `submit` cleans the input, sends nothing when there are problems and gives each picture its own problem; "cleared when that address changes"; the draft stays after a refused and after a failed save; `isChanged` is false at the start, true for each field, the layout and the list, and false again when everything is put back
- [X] T027 [US3] Create `features/projects/useProjectForm.ts` until T026 passes, including tags as typed and saving through `createProject` or `updateProject`
- [X] T028 [P] [US3] Extend `app/admin/_components/ProjectFormDialog.test.tsx` and let it fail: several pictures with previews, also a GIF; every control works with mouse and keyboard and its name says which picture it belongs to; the focus table of the contract, including both ends of the list; `empty`, `invalid` and `notAllowed` each have their own message, linked to the address field, at the right picture; a preview that does not load gives a warning and saving still works; all fields keep their text after a refused and a failed save; Escape and the close button ask only when something changed, "no" keeps everything, and closing is not possible while saving; after a successful save there is no question; with 20 pictures every picture and the save button can be reached and used
- [X] T029 [US3] Create `app/admin/_components/PictureField.tsx` and `PictureListField.tsx`, each with its own CSS module (`PictureField.module.css` and `PictureListField.module.css`) for sizes, spacing and positions, and Tailwind classes only for the look (constitution III). The styling of the existing admin components stays as it is. Change `ProjectFormDialog.tsx` to `useProjectForm` with `onSubmit` and fields that show the draft, so React no longer empties them (research R8). Put all texts in `admin.form` of `content/en.ts` and remove `imageUrl`. T028 passes
- [X] T030 [US3] Let only `ProjectFormDialog.tsx` listen to Escape: remove `useEscapeKey` from `app/admin/_components/CreateProjectButton.tsx` and `ProjectListItem.tsx`. Move the test "closes the create form with Escape" from `CreateProjectButton.test.tsx` to `ProjectFormDialog.test.tsx`, and add a test to `ProjectListItem.test.tsx` that the first of several pictures is the cover in list and grid
- [X] T031 [US3] Change `cypress/e2e/admin.cy.ts` and `cypress/support/testData.ts` from the single field to the list (add a picture, then its address), and let "shows an error when saving fails and keeps the project unchanged" also check that the typed title is still in the form. Other steps and checks stay (FR-032)
- [X] T032 [US3] Add to `cypress/e2e/adminPictures.cy.ts`: "can remove the last picture"; "adds, reorders and removes pictures and shows the result on the desktop" (three pictures of which one GIF, move one up, remove one, save, reload; the form, the cover and the project window agree); "uses a description for screen readers"; "manages the list with only the keyboard"; "refuses wrong addresses at the right picture and keeps everything typed" (all three problems at once, nothing sent to the server); "asks before closing a changed form" (Escape and close button, with both answers; no question without changes); "saves an allowed picture that does not load, with a warning"
- [X] T033 [US3] Sabotage T031 and T032 (use the form's `action` again; save the list in the old order; do not remove a picture; use the last picture as the cover; put every message at the first picture; skip the address check; close without a question; block saving when a preview fails; lose the focus after moving), confirm each intended failure, restore, and log it in `specs/006-project-pictures/verification.md`

**Checkpoint**: the admin can fill the carousel.

---

## Phase 6: User Story 4 — Existing projects survive the change (P1)

**Goal**: It is proven that the version that is live now works on the changed database, and that going back is safe.
**Independent test**: Do the database change on a database with projects made by the old version, check that the old version still works on it, then start the new version and compare every project.

- [X] T034 [US4] Run `git fetch` and put `origin/master`, the version that is live now, in a temporary git worktree outside the repository folder, with `npm ci` and the test settings of `.env.test.local`. Do not use the local `master`: it can be behind. Note the commit. Run its own full Cypress suite against the changed test database. All pass, which shows that the old version can list, create, edit, hide and delete on it. Record it in `specs/006-project-pictures/verification.md`. This suite leaves the old seed in the test database, without picture lists
- [ ] T035 [US4] Run `npm run test:db:reset` of the new version first, so the database has the seed with picture lists again. In the **new** version, move a picture of seed project B to another place, so its cover and order differ from the seed. In the **old** version, make one project with a picture and one without. Read and record the layout and list of every project. **Maintainer**: run `supabase/migrations/0002_project_layout_and_pictures.sql` a second time on the test project, and then the check of `specs/006-project-pictures/contracts/database-change.md` without its layout line, because the seed uses all layouts. Expected: no rows; the first project has its picture as the only one in its list; the second has an empty list; the layout and list of every other project are exactly as recorded, also the changed order of project B (FR-026)
- [X] T036 [US4] Open the two projects from the old version in the new version: both are in landscape with the picture they had. Change the cover of one and remove all pictures of the other, then look at them in the old version: the new cover, and no picture (FR-027). Record T035 and T036 in `specs/006-project-pictures/verification.md`, remove the worktree, and reset the test database with `npm run test:db:reset`

**Checkpoint**: the four P1 stories together are the smallest version worth releasing.

---

## Phase 7: User Story 5 — Moving pictures under control (P2)

**Goal**: Every GIF can be stopped and started, and stands still at first for visitors who ask for less motion.
**Independent test**: Open the test project with a GIF, once with the normal system setting and once with less motion.

- [X] T037 [P] [US5] Write failing tests: in `features/images/imageUrls.test.ts` that `windowGif` puts `f_webp,fl_awebp,q_auto,w_1000,c_limit` in a Cloudinary address and leaves others alone; in a new `features/images/useGif.test.tsx`, with a GIF of four one-colour frames, that it downloads once, gives a new `playUrl` for every start, gives a still of the first frame while another frame is playing, reports `failed` for a failed download and for a file that is not a picture, and cancels its download and releases its addresses when it leaves the page; in a new `hooks/useReducedMotion.test.tsx` that it follows the system setting
- [X] T038 [US5] Create `features/images/useGif.ts` and `hooks/useReducedMotion.ts`, and add `windowGif` to `features/images/imageUrls.ts`, until T037 passes (research R1 and R5)
- [X] T039 [P] [US5] Write failing tests: in `components/ProjectPicture/ProjectPicture.test.tsx` that a playing GIF is an `<img>` and a stopped one a `<canvas>` with the first frame, in the same place and size and with the same accessible name, and that a GIF loaded ahead does not play; in `components/PictureCarousel/PictureCarousel.test.tsx` that the play/stop button only exists for a GIF that is ready, that a single GIF has only this button, that a GIF plays when it becomes current and stands still with less motion, that going away and back starts as the first time, and that nothing moves when the button appears or goes
- [X] T040 [US5] Add GIFs to `components/ProjectPicture/ProjectPicture.tsx` and the play/stop button, with the same theme classes as the other buttons, to `components/PictureCarousel/PictureCarousel.tsx`, with "Play GIF" and "Stop GIF" in `content/en.ts`. T039 passes
- [X] T041 [US5] Add to `cypress/e2e/projectPictures.cy.ts`: "plays, stops and restarts a GIF" (with mouse and keyboard; when stopped, the canvas is red like the first frame) and "keeps a GIF still with less motion until play is chosen" (also after going away and back)
- [X] T042 [US5] Sabotage T041 (a button that does nothing; ignore less motion; leave the canvas empty; keep playing after going away and back), confirm each intended failure, restore, and log it in `specs/006-project-pictures/verification.md`
- [X] T043 [US5] Try the carousel and a GIF by hand in WebKit, the engine of Safari, with the Playwright browser that is already installed, and in Firefox: play, stop, play again, a tall and a small picture. Record it in `specs/006-project-pictures/verification.md`

**Checkpoint**: every movement in a project window can be stopped.

---

## Phase 8: User Story 6 — Missing and broken pictures (P2)

**Goal**: A visitor never sees an empty frame or a broken picture symbol.
**Independent test**: Open a project without pictures, and a project of which one picture cannot be loaded.

- [X] T044 [P] [US6] Write failing tests: in `components/ProjectPicture/ProjectPicture.test.tsx` that a still picture and a GIF that fail, and an address that is not allowed, show `pictureFailed` and no broken picture; in `components/PictureCarousel/PictureCarousel.test.tsx` that a failed picture keeps the controls, that the message is announced after a change, and that a next picture that failed while loading ahead shows and says nothing until it is current; in `components/apps/ProjectApp/ProjectApp.test.tsx` that without pictures each layout shows title, text, tags, duration and link, and no picture area or controls
- [X] T045 [US6] Add the message to `components/ProjectPicture/ProjectPicture.tsx` with `pictureFailed` in `apps.project` of `content/en.ts`, and let `components/apps/ProjectApp/ProjectApp.tsx` and `ProjectApp.module.css` leave out the picture column when there are no pictures. T044 passes
- [X] T046 [US6] Add to `cypress/e2e/projectPictures.cy.ts`: "shows a message for a broken picture and keeps the others reachable", "shows the message when the only picture is broken" and "shows a project without pictures as text only" (no picture area, no empty column, no console errors)
- [X] T047 [US6] Sabotage T046 (no message; stop the carousel at a failed picture; always draw the picture area), confirm each intended failure, restore, and log it in `specs/006-project-pictures/verification.md`

**Checkpoint**: all stories work.

---

## Phase 9: Polish & Close-out

- [X] T048 Search `components/`, `features/`, `app/`, `content/` and `cypress/` for leftovers (`imageSrc` of a project, `layoutButton`, `layoutControls`, `imageUrl` texts, `name="image"`, unused styles in `components/apps/ProjectApp/ProjectApp.module.css`) and remove them
- [X] T049 [P] Update the list of tested flows in the Cypress summary step of `.github/workflows/main.yml`
- [X] T050 [P] Update `README.md`: the new folders and hooks, `config/pictureHosts.ts` as the place for allowed picture hosts, `project.pictureBar` for a new theme, the pictures in the test table, and that a database change is done by hand before a release
- [X] T051 [P] Update `docs/backlog.md`: spec 006 is built, F-13 (#51) is done, #42 stays open and names `imagesrc` as the field that follows the cover, #15 no longer lists the layout buttons as a visitor feature
- [X] T052 Run `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run test:components` at the same time, then `npm run build:test` with the full Cypress suite; all pass; record the numbers in `specs/006-project-pictures/verification.md`
- [ ] T053 Walk through the manual scenarios in `specs/006-project-pictures/quickstart.md`, run Lighthouse locally against the test database, and note the results in `specs/006-project-pictures/verification.md`. Say which scenarios the maintainer still has to try, such as the look of the controls in each theme and the time of SC-005
- [X] T054 Commit in small batches, get the maintainer's approval, and push once to `Development`, only after T005. The full pipeline in `.github/workflows/main.yml` is green. Compare its Lighthouse scores with the baseline from T002; no category is lower
- [X] T055 Prepare the pull request from `Development` to `master` with the release steps, the migration and the check from `specs/006-project-pictures/contracts/database-change.md` in its text (FR-028)
- [ ] T056 **Maintainer**: follow steps 3 to 7 of the release order in `specs/006-project-pictures/spec.md`: pause, CSV export, comparison, migration and check on the live database, merge, check of the live site. Also confirm that sign-up is turned off in the live Supabase project (plan, Risks). Record each step in `specs/006-project-pictures/verification.md`
- [ ] T057 With the maintainer's approval of the text, comment on and close issue #51, and set the status in `specs/006-project-pictures/spec.md` to Implemented

---

## Dependencies & Execution Order

- Setup (T001–T002) → Foundational (T003–T011) → stories → Polish.
- **T005 waits for the maintainer.** Code and component tests can go on; the seed reset, E2E tests and sabotages cannot.
- **US1** needs Foundational only.
- **US2** needs US1, because both change `ProjectApp`.
- **US3** needs Foundational and the layout choice of US1 (T014). Its E2E test looks at the result in the carousel, so it comes after US2.
- **US4** needs US3 for T035 and T036; T034 can already run after T005. T034 puts the old seed back, so T035 starts with a reset.
- **US5** and **US6** need US2, and share `ProjectPicture`, `PictureCarousel` and `projectPictures.cy.ts`, so do them one after the other.
- Within a story: unit and component tests → code → E2E tests → sabotage.
- T054 → T055 → T056 → T057.

## Parallel Opportunities

- Foundational: T004 and T006 next to T003; T008 and T011 next to T007.
- US2: T017, T019, T020 and T022 (reducer, themes and tests of two components).
- US3: T026 and T028. The code of US3 can be written next to US2, except for its E2E tests.
- US4: T034 while US3 is being written, as long as no other Cypress run uses the test database.
- US5: T037 and T039.
- Polish: T049, T050 and T051.

### Example: User Story 2

```text
Task: "T017 Failing tests for show-picture in features/windows/windowReducer.test.ts"
Task: "T019 project.pictureBar in the three themes"
Task: "T020 Failing tests in components/ProjectPicture/ProjectPicture.test.tsx"
Task: "T022 Failing tests in components/PictureCarousel/PictureCarousel.test.tsx"
```

## Implementation Strategy

1. **MVP**: Foundational and US1. This alone solves #51, with one picture per project.
2. **Then** US2 and US3 together: a carousel is only useful when the admin can fill it.
3. **US4** before anything is released, because the live database is changed by hand.
4. **US5 and US6** finish the behaviour for GIFs and broken pictures. They ship in the same push.
5. **One push and one release**: stories are commits, not separate pushes.
