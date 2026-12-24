# Tasks: Better Visibility in Search Engines

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/pages-for-search-engines.md](./contracts/pages-for-search-engines.md), [quickstart.md](./quickstart.md)

**Tests**: requested (FR-020 to FR-022, constitution IX). Component tests are written first and must fail. Every new or changed end-to-end test is sabotaged and logged in `verification.md`, and logs its time with `logFlowMetric`, like the existing ones.

**Running tests**: during the work only the tests of what changed; everything once, in T029. End-to-end tests run against `npm run build:test` with `npm run start:test`, never the development server. `search.cy.ts` and `notFound.cy.ts` only read, so after one reset they may run at the same time as the other files that only read (`themeSwitcher`, `startMenu`, `styles`, `desktop`, `windowDragging`). `admin.cy.ts` and the other files share one test database and run after each other.

**Commits**: none between the tasks. One commit and one push, in T030.

**From the maintainer, before the release**: the address of the LinkedIn profile (T013), and whether `public/profilepic.jpg` may go (T027). Neither holds up the other tasks.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run at the same time as other tasks (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to

## Phase 1: Setup

- [x] T001 Create `specs/011-search-visibility/verification.md` with the sections "Checks", "Sabotage", "Lighthouse before and after", "Styles looked at" and "Quickstart". Before any code changes, fill in two sets of Lighthouse scores for `/`, `/login` and `/admin` (FR-023, research R9): those of the last green pipeline run on `Development`, with its number, and the median of three local runs. Also note the compressed JavaScript that `/` and `/login` load now

---

## Phase 2: Foundational (blocks every story)

**Purpose**: pages are closed for search engines unless they open themselves. The stories change these files further.

- [x] T002 In `content/en.ts`, under `site`: add `profession: "Software Developer"`, remove `keywords`, `openGraph.title` and `openGraph.description` (research R2), and check that `title` and `description` name the maintainer, the profession and the main techniques (FR-007). The address of the site stays only in `config/site.ts` (FR-019)
- [x] T003 In `app/layout.tsx` keep only `metadataBase`, the title pattern and author, and set `robots` to `index: false`. In `app/page.tsx` export `metadata` with the description, `alternates.canonical` = `/`, `robots` = index and follow, and `openGraph` with `url`, `siteName`, `type` and `locale`; the title and description of the preview are filled in by Next.js (research R2). The present picture moves along until T017. Check with `npm run build:test` that `/` gives the tags of the contract, except those of the picture (T017), and that `/login` holds nothing of the home page

**Checkpoint**: `npm run typecheck` and `npm run lint` pass. The site looks the same.

---

## Phase 3: User Story 1 - Somebody finds a project through a search engine (P1) 🎯 MVP

**Goal**: the text of every visible project is on the home page without scripts.

**Independent test**: request the home page without running its scripts, and check that the text of every visible project is in the answer.

- [x] T004 [US1] Write failing tests in `components/ProjectIndex/ProjectIndex.test.tsx` with `testProject` and `testVersion` from `features/projects/projectTestHelpers.ts`: per project one `h2` with the title, the description and a list of the techniques of the newest version, in the given order; nothing of older versions; without a description "the paragraph is left out", without techniques "the label and list are left out"; without projects nothing at all; two projects with the same title both appear; `<b>`, `&` and quotes are shown as text; no `a`, `button` or `tabindex` inside
- [x] T005 [US1] Create `components/ProjectIndex/ProjectIndex.tsx`, a server component with one `article` per project as in the contract, with the present label "Tech used" from `content/en.ts`, until T004 passes. Add `ProjectIndex.module.css` only when a sentence would otherwise be read as one long word (`sr-only` sets `white-space: nowrap`)
- [x] T006 [US1] Put `ProjectIndex` in the `sr-only` section of `app/page.tsx`, after the introduction, and give that section `data-cy="project-index"`. It uses the projects that the page already loads, so there is no second call. The one `h1` stays (FR-004). `Desktop` and everything in it stay as they are (FR-018)
- [x] T007 [US1] Create `cypress/e2e/search.cy.ts` with `cy.request`, so without scripts: the title, description and techniques of every visible project of `seedProjects` are in the readable part of `/` (FR-001, SC-001); nothing of `seedProjects.hidden` is anywhere in the whole answer, not its title, description, techniques or older version (FR-003, SC-002). In the browser: the readable text of a project is equal to that in its window (FR-002); the headings are one `h1` and one `h2` per project; Tab never stops inside the readable part, and it covers no visible pixels (FR-005)
- [x] T008 [US1] Extend `cypress/e2e/admin.cy.ts`: after creating, changing, hiding, showing and deleting a project, `cy.request("/")` has the new text at once, or nothing of it any more. Add the checks to the tests that already do these steps, each time also checking that the text was there before it goes. The present delete test removes the hidden project, which never was on the home page, so let it delete a visible one, `seedProjects.visibleC`; every test starts from the seed again

**Checkpoint**: search engines can read all projects. This is already useful without the other stories.

---

## Phase 4: User Story 2 - The maintainer sees how the site does in search engines (P1)

**Goal**: a list of pages with a true date, information about the person, and a guide for Search Console.

**Independent test**: follow the guide from start to end, and check that Search Console accepts the site and its list of pages.

- [x] T009 [P] [US2] Write failing tests in `features/search/lastChange.server.test.ts`: `lastChangeOf` gives the latest `updatedAt`, also when it is not the first and when the times are written with different time zones; empty or wrong dates are skipped; without a valid date it gives nothing. In `app/sitemap.server.test.ts`, with `getVisibleProjects` replaced: one address, the site; the date of the last change; no date without projects, which is also what an unreachable database gives (FR-009; T011 proves that)
- [x] T010 [US2] Create `features/search/lastChange.ts` and change `app/sitemap.ts` (research R4) until T009 passes. `changeFrequency` and `priority` go. The build must show `/sitemap.xml` as made for every request
- [x] T011 [P] [US2] In `features/projects/actions.server.test.ts` write a failing test: `updateProjectVisibility` also sets `updated_at` to now. Then change `features/projects/actions.ts`. Also test there what exists already: when the database gives an error, `getVisibleProjects` gives an empty list and does not fail, so the home page and the list of pages keep working
- [x] T012 [P] [US2] Write failing tests in `features/search/aboutPerson.server.test.ts` for the object in the contract: the site, the name, "Software Developer", the address, and every profile of `publicProfiles`; no e-mail address, phone number or home address (FR-011); a `<` in a text cannot end the script
- [x] T013 [US2] Add the list `publicProfiles` to `config/site.ts`, with `githubUrl` and, once the maintainer has given it, the LinkedIn address; until then it is left out. Create `features/search/aboutPerson.ts` until T012 passes, and put its result in `app/page.tsx` as one `<script type="application/ld+json">`
- [x] T014 [P] [US2] Write `docs/search-engines.md` for the maintainer, in steps with links, to be done in 15 minutes (FR-013, SC-005): the difference between Search Console and Analytics; an own domain first, if wanted; checking the verification, and why `public/google7e46ed0fe9cbb66c.html` must stay (FR-012); handing in `sitemap.xml`; asking for the home page to be listed; which report to read after four weeks and what the words in it mean; the same for Bing, by taking over the data from Search Console; refreshing an old link preview; how to open a new page for search engines. Check every step against the present help pages of Google and Bing
- [x] T015 [US2] End-to-end tests in `cypress/e2e/search.cy.ts`: `/sitemap.xml` has exactly one address (FR-006) with a valid date that is the same when asked twice; the information about the person on `/` is valid JSON with the name, the profession and the profiles; the Google file still answers with its own name. In `cypress/e2e/admin.cy.ts`: hiding and showing a project gives a later date in `/sitemap.xml`

**Checkpoint**: the site is ready to be handed in to Google.

---

## Phase 5: User Story 3 - A shared link looks good (P2)

**Goal**: a preview with a picture that has the stated size.

**Independent test**: check the picture, title and description of the home page with a link preview tool.

- [x] T016 [US3] Make `features/search/linkPreview.jpg` (research R6, FR-014): a JPEG of exactly 1200 × 630 px and at most 300 KB, with letters that stay sharp. A temporary page draws the real `WindowFrame` in the style `WinXP` on its wallpaper, with the name at 80 px or more and "Software Developer" at 48 px or more, and no photo. Take a screenshot in Chromium, look at it at full size and 300 px wide, and show it to the maintainer. Remove the temporary page
- [x] T017 [US3] Import the picture in `app/page.tsx` and give its `src`, `width` and `height` to `openGraph.images`, with a description from `content/en.ts` that says what is on it. The numbers are never typed by hand
- [x] T018 [US3] End-to-end tests in `cypress/e2e/search.cy.ts`: `/` has every tag for search results and previews in the contract, each exactly once; the title and description of the preview are those of the page and hold the name and the profession; the picture behind `og:image`, asked from the local site, really is as large as its tags say and 1200 × 630 px, and at most 300 KB (SC-003)

**Checkpoint**: a shared link shows a good preview.

---

## Phase 6: User Story 4 - The maintainer sees how many people visit (P2)

**Goal**: only visits to the home page are counted, without storing anything.

**Independent test**: visit the live site once and check that the visit appears in the statistics.

- [x] T019 [US4] End-to-end tests in `cypress/e2e/search.cy.ts` (research R8): a visit to `/` hands exactly one address to the counter, `/` (read from `window.vaq`, because the script of Vercel does not exist locally); going on to login through the start menu in the same tab hands over nothing more, and opening `/login` or an unknown address directly hands over nothing (FR-016); after a first visit there is no cookie, and nothing in `localStorage` and `sessionStorage` (FR-017); the page asks for no script of Google (FR-015). `<Analytics />` stays where it is in `app/page.tsx`
- [x] T020 [US4] Add to `docs/search-engines.md` where the numbers are in Vercel, what is counted and what not, and that it needs no question for permission

**Checkpoint**: the counter is guarded by tests.

---

## Phase 7: User Story 5 - Private pages stay out of the search results (P3)

**Goal**: private pages are never listed, and an unknown address shows an error window in the visitor's style.

**Independent test**: read what the login, admin and "not found" pages tell search engines.

- [x] T021 [P] [US5] Give the private pages their own title, short description and `alternates.canonical` (`/login` and `/admin`): new `app/login/layout.tsx` ("Admin login"), and the metadata of `app/admin/page.tsx` ("Admin – Projects"), with texts from `content/en.ts`. Without the description and the address their SEO scores would drop (research R2). In `app/robots.ts` remove the lines that forbid `/admin` and `/login`, with one sentence why (research R3): search engines must be able to read "do not list" (FR-010). In `lib/supabase/proxy.ts` protect only `/admin` and what is below `/admin/`, so `/administrator` is an unknown address (research R7). Test in `app/robots.server.test.ts`: nothing is forbidden, and the list of pages is named
- [x] T022 [P] [US5] Write failing tests in `components/NotFoundWindow/NotFoundWindow.test.tsx`: one window in the style of the visitor, for `WinXP`, `macSystem1` and `Win8`; the `h1`, one sentence and one real button with its name; no minimize or close button, no bar and no icons; the button goes to `/` with a click, Enter and Space
- [x] T023 [US5] Create `components/NotFoundWindow/NotFoundWindow.tsx` and `NotFoundWindow.module.css` until T022 passes (FR-008, research R7): the background, letters and sizes of the style, one `WindowFrame` in the middle that is as high as its content, and a button with `controls.defaultButton`. Texts in `content/en.ts`. Then `NotFoundLoader.tsx`, which loads it with `next/dynamic`, and `app/not-found.tsx` with the title "Page not found". `data-cy` as in the contract. Compare the JavaScript of `/` and `/login` with T001: at most 5 KB more, compressed
- [x] T024 [US5] Look at the error window in all 32 styles in a real browser at 1280 × 720, and list the result per style in `verification.md`. Correct faults in `components/NotFoundWindow/NotFoundWindow.module.css`, not in the styles
- [x] T025 [US5] End-to-end tests. In a new `cypress/e2e/notFound.cy.ts`: an unknown address gives status 404 and, in the answer of the server, the style of the cookie, or `WinXP` without one; in every style the window is completely on the screen, its texts are not cut off and have a contrast of 4.5:1 (`cypress/support/contrast.ts`), and the focus on the button is visible; the button leads to the desktop in the same style, with the mouse, Enter and Space. Set the style with the cookie, so no theme switcher is needed. In `cypress/e2e/search.cy.ts`: `/login`, `/admin` signed in with `logIn` of `cypress/support/admin.ts`, and an unknown address all hold `noindex` and a title of their own, and no `og:` tag or description of the home page (SC-004); `/login` and `/admin` have a description of their own and a `canonical` that names the page itself, and the unknown address has neither; `/robots.txt` forbids nothing; signed out, `/administrator` gives status 404, and `/admin` and `/admin/something` still lead to `/login`

**Checkpoint**: all stories work.

---

## Phase 8: Finish

- [x] T026 Sabotage every new or changed end-to-end test, and record what was broken and how each failed in `specs/011-search-visibility/verification.md` (FR-022). Combine sabotages that break different tests in one build, and undo all of them
- [x] T027 [P] Update `README.md` (folders, test table, the link picture in the credits, a link to `docs/search-engines.md`), `docs/backlog.md` (spec 011 is done; what is left of R-4) and the list of tested flows in `.github/workflows/main.yml` (FR-024). `public/profilepic.jpg` is no longer used: ask the maintainer whether it may go or is kept for About Me (#16), and do not remove it without an answer
- [x] T028 Walk through the local part of `specs/011-search-visibility/quickstart.md` by hand on the production build and record it in `verification.md`
- [x] T029 All checks once: `npm run lint`, `npm run typecheck`, `npm run format:check`, all Vitest tests, the build, all end-to-end tests and Lighthouse. Checks that do not depend on each other run at the same time, but Lighthouse runs alone, because other work lowers its scores. Record the results in `verification.md`, and compare the median of three local Lighthouse runs with the local one of T001: performance at most 2 points lower, the others not lower (FR-023). The home page has at least 95 for SEO (SC-006)
- [x] T030 One commit with the documents, code and tests of this spec, and one push to `Development`. Then check that the pipeline is green, and compare its Lighthouse scores with the pipeline run of T001. Report that result to the maintainer; it goes into `verification.md` with the next commit, not with a push of its own

**After the release, by the maintainer**: the part "After the release" of `quickstart.md` and the guide `docs/search-engines.md`. SC-007 and SC-008 are checked after four and eight weeks and do not hold up the spec.

---

## Dependencies

- Phase 2 blocks all stories: T003 needs T002.
- **US1**: T005 needs T004, T006 needs T005, and T007 and T008 need T006.
- **US2**: T010 needs T009, T013 needs T012, and T015 needs T010, T011 and T013. T014 needs nothing.
- **US3**: T017 needs T016, and T018 needs T017.
- **US4**: T019 needs only phase 2, but its part about unknown addresses is final after T023. T020 needs T014.
- **US5**: T023 needs T022, T024 needs T023, and T025 needs T021 and T024.
- The stories do not need each other. T006, T013 and T017 all change `app/page.tsx`, and T007, T015, T018, T019 and T025 all change `cypress/e2e/search.cy.ts`, so those come after each other. T007 creates that file; when another story goes first, that story creates it.
- Phase 8 needs all stories. T028 and T029 come after T026 and T027, and T030 is last.

## Parallel Work

- **US2**: T009, T011, T012 and T014 at the same time.
- **Between stories**: after phase 2, T004, T009, T011, T012, T014, T016, T021 and T022 have no shared files, except for texts in `content/en.ts`.
- **End-to-end**: `search.cy.ts` and `notFound.cy.ts` only read and can run at the same time; `admin.cy.ts` runs after them.
- **Finish**: T027 next to T026.

## Strategy

1. **MVP**: phases 2 and 3. Search engines can read every project.
2. Phase 4 makes it measurable: the site can be handed in to Google with a true date.
3. Phases 5 to 7 add the preview, the guard on the counter and the error window, in any order.
4. Phase 8 proves the tests and delivers everything in one commit.
