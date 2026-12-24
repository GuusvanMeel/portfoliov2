---
description: "Task list for spec 005: apps in the start menu"
---

# Tasks: Apps in the Start Menu

**Input**: Design documents from `specs/005-start-menu-apps/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/start-menu-and-windows.md, contracts/daily-call.md, quickstart.md

**Tests**: Requested (FR-016 to FR-019, FR-026; constitution IX). Every new or changed E2E test is sabotaged locally and logged in `specs/005-start-menu-apps/verification.md`.

**Metrics**: every new E2E test for a visitor flow logs its time with `logFlowMetric` (`Desktop: …`), like the existing desktop tests.

**Running E2E tests**: always against `npm run build:test` + `npm run start:test`, never the development server. A sabotage needs a fresh build. Combine sabotages that break different tests in one build.

**Where the work lands**: directly on `Development` (constitution 1.3.0), as small local commits and one push at the end.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to

## Phase 1: Setup

- [ ] T001 Create `specs/005-start-menu-apps/verification.md` with the sections "Local results", "Sabotage log", "Lighthouse baseline vs result", "Manual quickstart scenarios" and "Daily call"
- [ ] T002 Record the baseline in `specs/005-start-menu-apps/verification.md`: the Lighthouse scores of CI run 51472445019 (the result of spec 004, same app code), and a local run of `npm run test:components` and the full Cypress suite, all green before the first code change

---

## Phase 2: Foundational (blocks US1 and US2)

**Purpose**: Starting places become data per app, calculated with the drawn width.

- [ ] T003 In `features/windows/types.ts` add `MenuApp = Exclude<AppType, "projects">`, and in `features/windows/appDefinitions.tsx` export `menuApps: readonly MenuApp[]` with `theme-switcher`, `about`, `contact` in that order
- [ ] T004 Change the `getStartPosition` tests in `features/windows/windowPlacement.test.ts` to the new `StartPlace` and let them fail: `{ from: "left", share: 0.25 }` and `{ from: "right", distance: 40 }` give today's positions; never left of the browser; with the start places of `appDefinitions` and a drawn width of at least 280, the three menu apps do not overlap at browser widths 1280, 1440 and 1920, and start right of the 110 px wide project icons
- [ ] T005 Implement `StartPlace = { from: "left"; share: number } | { from: "right"; distance: number }` in `features/windows/windowPlacement.ts`. In `features/windows/appDefinitions.tsx` use: theme switcher left 0.2, projects left 0.25, about right 420, contact right 40. In `components/DraggableWindow/DraggableWindow.tsx` rename the prop `startPos` to `startPlace`, and calculate `size` first so `getStartPosition` gets the **drawn** width (research R3). Adapt `components/Desktop/Desktop.tsx` and `components/DraggableWindow/DraggableWindow.test.tsx`, and add a test there that a window defined 250 px wide with `{ from: "right", distance: 420 }` ends 420 px from the right edge. T004 passes

**Checkpoint**: `npm run typecheck` and `npm run test:components` pass; the desktop looks the same, except where the theme switcher and About me open.

---

## Phase 3: User Story 1 — Open every app from the GuusOS menu (P1) 🎯 MVP

**Goal**: The menu opens Theme switcher, About me and Contact, with one window per app, and the desktop only has project icons.
**Independent test**: Open the menu, choose each app, and check that its window opens and that the desktop only holds project icons.

- [ ] T006 [P] [US1] Write failing tests for `open` in `features/windows/windowReducer.test.ts`: a menu app without a window gets a new one in front; a menu app that is open, behind another window, or minimized gets no second window but the same result as `focus` (in front, restored, active, position kept); ten times `open` in a row leaves one window; after closing, a new window without a position opens; the same project can still be opened twice
- [ ] T007 [US1] Implement that rule in the `open` case of `features/windows/windowReducer.ts` until T006 passes, and add one test through `openWindow` in `features/windows/useWindowManager.test.tsx`
- [ ] T008 [P] [US1] Write failing tests in `components/StartMenu/StartMenu.test.tsx` (inside `ThemeProvider`, with real clicks and `userEvent.keyboard`): the items are Theme switcher, About me, Contact and Admin login in that order; a click, Enter and Space each call `onOpenApp` once with the right app, close the menu and put the focus on the GuusOS button; Tab from the button goes to the first item; Escape closes an open menu and puts the focus on the button; Escape with a closed menu does not move the focus; a press on an input outside closes the menu and leaves the focus on that input; Admin login is a link to `/admin`; `aria-expanded` follows the state
- [ ] T009 [US1] Create `features/desktop/useStartMenu.ts` following `specs/005-start-menu-apps/contracts/start-menu-and-windows.md`, with the existing `useClickOutside` (`mousedown`) and `useEscapeKey`
- [ ] T010 [US1] Create `components/StartMenu/StartMenu.tsx` and `components/StartMenu/StartMenu.module.css`: move the button, menu and their styles (`startButton`, `startIcon`, `startArea`, `startMenu`, `startMenuItem`) out of `components/Taskbar/`; put the menu **after** the button in the page; build the app items from `menuApps`; add the markers `data-cy="start-menu-item"` and `data-app` from the contract. In `content/en.ts` make the `startMenu` texts fit `menuApps` and remove `projects`. T008 passes
- [ ] T011 [US1] Use `StartMenu` in `components/Taskbar/Taskbar.tsx` with a new prop `onOpenApp`, and pass `openWindow` to it from `components/Desktop/Desktop.tsx`
- [ ] T012 [US1] Remove the app icons from the desktop: `desktopAppIcons` in `components/Desktop/Desktop.tsx`, `desktopLabel` in `features/windows/appDefinitions.tsx` and `content/en.ts`, and the `icon` prop in `components/DesktopIcon/DesktopIcon.tsx`. The `▣` fallback stays: a project made in the admin panel has no desktop icon
- [ ] T013 [US1] Change `openApp` in `cypress/support/windows.ts` to open an app through the menu (GuusOS button, then `[data-app="<type>"]`), and in `cypress/e2e/desktop.cy.ts` rename "opens a window from a desktop icon …" to the menu and check the new item order in "opens and closes the start menu". Other steps and checks stay the same (FR-018)
- [ ] T014 [US1] Create `cypress/e2e/startMenu.cy.ts` with: "opens each app from the menu in front" (menu closed, window active); "brings an app that is behind another window forward" and "restores a minimized app in its own place" (moved first; same window id, same position within 1 px, one window and one taskbar entry); "opens one window for ten choices of the same app"; "opens an app with only the keyboard" and "closes the menu with Escape" (`cy.press` with Tab, Enter and Escape; focus back on the GuusOS button); "shows only project icons on the desktop" (every `desktop-icon` id starts with `project-`, the first one is at the top left, in every theme)
- [ ] T015 [US1] Sabotage T013 and T014 (always open a new window; do not restore a minimized one; an item without an action; no focus on the button; ignore Escape; put one app icon back on the desktop), confirm each intended failure, restore, and log it in `specs/005-start-menu-apps/verification.md`

**Checkpoint**: every app opens from the menu. The fixed theme buttons at the top left are still there until US2 replaces them, so visitors can always change the theme.

---

## Phase 4: User Story 2 — See the theme switcher on startup (P1)

**Goal**: The theme switcher and Contact are open after loading, with the theme switcher in front, and nothing overlaps at 1280 × 720.
**Independent test**: Load the page and check which windows are open, which one is active, and that a theme can be chosen right away.

- [ ] T016 [US2] Change the "initial state" test in `features/windows/windowReducer.test.ts` and let it fail: `theme-switcher-startup` first with z-index 1 and active, `Contact-startup` with z-index 0, `highestZIndex` 2. Adapt the tests there and in `features/windows/useWindowManager.test.tsx` that count windows, use `windows[0]` as the contact window or expect it to be active at the start, without dropping a check
- [ ] T017 [US2] Implement the new starting state in `features/windows/windowReducer.ts` and export the ids of both startup windows, until T016 passes
- [ ] T018 [US2] Remove the fixed `<ThemeSwitcher>` from `components/Desktop/Desktop.tsx`. Check in every theme that the text and all theme buttons fit in the theme switcher window without a scrollbar, and correct its size in `features/windows/appDefinitions.tsx` if not
- [ ] T019 [US2] Adapt the existing tests to two startup windows (FR-018): in `cypress/e2e/desktop.cy.ts` "opens with the contact window active …" becomes the theme switcher in front and active with Contact behind it, and the numbers of taskbar entries go up by one, also in `cypress/e2e/windowDragging.cy.ts`; `chooseTheme` in `cypress/support/windows.ts` looks inside the theme switcher window and no longer takes the first match
- [ ] T020 [US2] Add to `cypress/e2e/startMenu.cy.ts`: "starts with the theme switcher in front and Contact next to it" (at 1280 × 720: both visible, no overlap with each other or a project icon); "opens About me next to both startup windows" (at 1280 × 720: on the right half, no overlap with either); "changes the theme with one click after loading" (desktop and the name in the window change); "opens the theme switcher again after a reload and after closing it" (chosen theme kept); "keeps the theme switcher in front in a small browser window" (at 700 × 600)
- [ ] T021 [US2] Sabotage T019 and T020 (Contact in front; only one startup window; the theme switcher back at a quarter of the width; the defined instead of the drawn width for About me; give About me the place of the theme switcher), confirm each intended failure, restore, and log it in `specs/005-start-menu-apps/verification.md`

**Checkpoint**: US1 and US2 together are the smallest version worth releasing.

---

## Phase 5: User Story 3 — Icons that match every style (P2)

**Goal**: Every menu item, the GuusOS button and the taskbar entries of the apps have an original icon of the current theme.
**Independent test**: Open the menu and the app windows in each remaining theme and compare the pictures.

- [ ] T022 [US3] Ask the maintainer for approval to download the 13 files in research R4 (names, sources and sizes). Save them with the names from the contract in `public/icons/Win98/`, `public/icons/WinXP/` and `public/icons/classicMac/`: the Windows files through a browser, the Mac files from one fixed commit. Add transparent space to `About.png` of classicMac until it is 32 × 32. Look at every file before using it
- [ ] T023 [P] [US3] Write a failing test in `features/theme/iconFiles.server.test.ts` (node group) that reads the files of every theme in `themes`: all five names exist; the content is a real PNG; "at least 32 × 32 pixels and at most 30 KB", exactly 32 × 32 for themes whose `icons.className` keeps pixels sharp; all five differ within a theme
- [ ] T024 [US3] In `features/theme/types.ts` replace `assets` with `icons: { files: Record<ThemeIconName, string>; className: string }` and `ThemeIconName = MenuApp | "start-button" | "admin-login"`. Fill it in `features/theme/themes/win98.ts`, `winXp.ts` and `classicMac.ts`: `[image-rendering:pixelated]` for Win98 and classicMac, an empty string for WinXP. Give `debug.ts` the Win98 files until US4 removes it. T023 passes
- [ ] T025 [US3] Create `components/ThemeIcon/ThemeIcon.tsx` following the contract (`unoptimized`, 32 × 32, empty `alt`, `data-cy="theme-icon"`, `data-icon`) and use it for the four items and the GuusOS button in `components/StartMenu/StartMenu.tsx`
- [ ] T026 [US3] Use `ThemeIcon` for the entries of menu apps in `components/Taskbar/Taskbar.tsx`, remove `icon` from `features/windows/appDefinitions.tsx` and `components/Desktop/Desktop.tsx` (a project without an image keeps `▣`), and make the picture box 32 px in `components/Taskbar/Taskbar.module.css` (research R5)
- [ ] T027 [US3] Extend `components/StartMenu/StartMenu.test.tsx`: the pictures belong to the current theme and change with it, and the accessible name of each item is its text only (FR-013)
- [ ] T028 [US3] Add to `cypress/e2e/startMenu.cy.ts`: "shows a loaded icon for every item in every theme" (GuusOS button and four items; `naturalWidth` above 0; five different addresses per theme and none shared between themes) and "shows the same icon in the taskbar as in the menu, also after a theme change"
- [ ] T029 [US3] Sabotage T028 (one path to a missing file; one theme with the files of another; a fixed icon in the taskbar), confirm each intended failure, restore, and log it in `specs/005-start-menu-apps/verification.md`
- [ ] T030 [US3] Credit the icon sources of all three themes in `README.md`, with Microsoft and Apple as owners: the new address of the Windows site and the fixed commit of the Mac collection

**Checkpoint**: no broken picture in any theme, which resolves #41.

---

## Phase 6: User Story 4 — No more debug style (P2)

**Goal**: The debug theme is gone, and visitors who saved it get WinXP.
**Independent test**: Check the theme switcher and load the page with a saved debug theme.

- [ ] T031 [P] [US4] Change `features/theme/themeNames.test.ts` (`debug` is rejected; exactly Win98, WinXP and classicMac exist) and add to `features/theme/themeMigration.test.ts` that a saved `debug` is removed and gives `null`. Both fail first
- [ ] T032 [US4] Remove `debug` from `features/theme/themeNames.ts` and `features/theme/themes/index.ts`, and delete `features/theme/themes/debug.ts`, until T031 passes. Remove it from the theme lists in `components/DraggableWindow/DraggableWindow.test.tsx`, `cypress/e2e/desktop.cy.ts` and `cypress/e2e/windowDragging.cy.ts`; the outline stays covered in Win98 and classicMac
- [ ] T033 [US4] Add to `cypress/e2e/startMenu.cy.ts`: "offers exactly three themes" and "gives WinXP to a visitor with a saved debug theme" (once as a cookie, where the server's HTML already says WinXP, and once in `localStorage`; no console errors; choosing Win98 afterwards survives a reload)
- [ ] T034 [US4] Sabotage T033 (put `debug` back as a valid name; do not check the value of the cookie; do not check the value in `localStorage`), confirm each intended failure, restore, and log it in `specs/005-start-menu-apps/verification.md`

**Checkpoint**: a search for the debug theme only finds specs and history.

---

## Phase 7: User Story 5 — Databases that stay active (P3)

**Goal**: The live and the test database are read every day by a separate workflow.
**Independent test**: Start the daily call by hand and check that it reports both databases, and that it reports a failure when one cannot be reached.

- [ ] T035 [P] [US5] Write failing tests in `scripts/keepDatabasesActive.server.test.ts` with a fake `fetch`, never a real database: 5 `GET` requests per database with the address and headers from `specs/005-start-menu-apps/contracts/daily-call.md`; an empty list is a success; an HTTP error, a network error and missing settings each fail with their fixed reason; the other database is still called; a failed run gives exit code 1 and names the database; the output never contains a URL, a key or a network error text
- [ ] T036 [US5] Create `scripts/keepDatabasesActive.ts` following the contract: no packages, 30 seconds per request, only runs by itself when started directly (like `scripts/resetTestDatabase.ts`), until T035 passes
- [ ] T037 [P] [US5] Create `.github/workflows/keep-databases-active.yml` following the contract: cron `23 4 * * *`, `workflow_dispatch`, `contents: read`, Node.js 22, no `npm ci`, a limit of 5 minutes, and the four existing secrets
- [ ] T038 [US5] Run `node --env-file=.env.test.local scripts/keepDatabasesActive.ts`: `test` succeeds with 5 reads, `live` fails with `missing settings`, exit code 1. Record the output in `specs/005-start-menu-apps/verification.md`
- [ ] T039 [US5] Describe the daily call in `README.md`: what it does, how to start it by hand, and how to turn the schedule on again after 60 days without repository activity

**Checkpoint**: the daily call works locally. On GitHub it can only be tried after the merge into `master` (T048).

---

## Phase 8: Polish & Close-out

- [ ] T040 Search `components/`, `features/`, `content/`, `cypress/` and `public/` for leftovers (`desktopLabel`, `startPos=`, `definition.assets`, `loginIcon`, `taskbarLogo`, the debug theme, unused styles in `components/Taskbar/Taskbar.module.css`) and remove them, including the empty folder `public/icons/ClassisMac`
- [ ] T041 [P] Update the list of tested flows in the Cypress summary step of `.github/workflows/main.yml`
- [ ] T042 [P] Update `docs/backlog.md`: #41 (F-1), #49 (F-9) and #50 (F-10) done in spec 005; add spec 005 to the summary and the recommended order; give the later suggested specs (About Me and up) their new numbers, there and in each item
- [ ] T043 [P] Update the rest of `README.md`: three themes without debug, how to add a theme with its five icons, and the start menu in the test table
- [ ] T044 Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:components`, then `npm run build:test` with the full Cypress suite; all pass; record the numbers in `specs/005-start-menu-apps/verification.md`
- [ ] T045 Walk through the ten manual scenarios in `specs/005-start-menu-apps/quickstart.md` and note each result in `specs/005-start-menu-apps/verification.md`; leave the look of the icons to the maintainer and say which scenarios they still have to try
- [ ] T046 Commit in small batches, get the maintainer's approval, and push once to `Development`; the full pipeline in `.github/workflows/main.yml` is green. Compare its Lighthouse scores with the baseline from T002 in `specs/005-start-menu-apps/verification.md`; no category is lower
- [ ] T047 With the maintainer's approval of the text, comment on and close issues #41, #49 and #50, and set the status in `specs/005-start-menu-apps/spec.md` to Implemented
- [ ] T048 After the release to `master`: the maintainer starts "Keep databases active" once by hand and both databases succeed; after 7 days, check that both were read successfully at least once in every 48 hours (SC-009). Record both in `specs/005-start-menu-apps/verification.md`

---

## Dependencies & Execution Order

- Setup (T001–T002) → Foundational (T003–T005) → stories → Polish.
- **US1** needs Foundational.
- **US2** needs US1: the fixed theme buttons may only go when the menu can open the theme switcher again.
- **US3** needs `StartMenu` from US1 (T010). T022 waits for the maintainer; T023 and the code can start before it, but T024 only passes with the files.
- **US4** needs US2, because its tests choose a theme in the window. Do it after US3, so the icon type and the removal do not change the same files twice.
- **US5** depends on nothing else and can be done at any time after T001.
- Within a story: unit and component tests → code → E2E tests → sabotage.
- US1 to US4 share `Desktop.tsx`, `StartMenu.tsx` and `startMenu.cy.ts`, so work through them in order, not side by side.

## Parallel Opportunities

- US1: T006 and T008 (tests for the reducer and for the menu).
- US3: T023 while T022 waits for approval.
- US4: T031 while US3 is being sabotaged (T029).
- US5: the whole story next to US1–US4; within it T035 and T037.
- Polish: T041, T042 and T043.

### Example: User Story 1

```text
Task: "T006 Failing tests for one window per app in features/windows/windowReducer.test.ts"
Task: "T008 Failing tests for the menu in components/StartMenu/StartMenu.test.tsx"
```

## Implementation Strategy

1. **MVP**: US1 and US2 together. The menu alone leaves two ways to change the theme; the startup windows alone leave no way to open a closed app.
2. **Then** US3 (icons) and US4 (debug), which finish the look.
3. **US5** whenever it suits; it ships in the same push.
4. **One push**: everything goes to `Development` at once; stories are commits, not separate pushes.
