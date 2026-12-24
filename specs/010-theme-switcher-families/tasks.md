# Tasks: Theme Switcher With Four Buttons

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/theme-switcher.md](./contracts/theme-switcher.md), [quickstart.md](./quickstart.md)

**Tests**: requested (FR-022 to FR-025, constitution IX). Component tests are written first and must fail. Every new or changed end-to-end test is sabotaged and logged in `verification.md`, and logs its time with `logFlowMetric`, like the existing ones.

**Running tests**: during the work only the tests of what changed; everything once, in T031. End-to-end tests run against `npm run build:test` with `npm run start:test`, never the development server. `themeSwitcher`, `startMenu`, `styles`, `desktop` and `windowDragging` only read, so they may run at the same time; the other end-to-end files share one test database and run after each other.

**Commits**: none between the tasks. One commit and one push, in T032.

**Development server**: `next dev` of Next.js 16.5 writes an `AGENTS.md` in the project. It is not part of this spec: leave it out of the commit, unless the maintainer wants to keep it.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run at the same time as other tasks (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to

## Phase 1: Setup

- [X] T001 Create `specs/010-theme-switcher-families/verification.md` with the sections "Checks", "Sabotage", "Lighthouse before and after", "Styles looked at" and "Quickstart". Before any code changes, fill in two sets of Lighthouse scores for `/`, `/login` and `/admin` (FR-026, research R9): those of the last green pipeline run on `Development`, with its number, and the median of three local runs

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the hook, the place of a menu, windows as high as their content, and the new names in the style core. Visitors see no difference yet.

- [X] T002 [P] Write failing tests in `hooks/useMenu.test.tsx` for the contract of `useMenu`: `toggle` opens and closes; a press (`pointerdown`) outside closes, and a press inside `areaRef` does not; Escape closes and puts the focus on the button; focus that goes to an element outside closes and stays there; focus that goes nowhere (`relatedTarget` is empty, as when switching programs) keeps it open; `onOpenChange(false)` is never called while it is closed. Add to `components/StartMenu/StartMenu.test.tsx`: Tab after the last item closes the start menu
- [X] T003 Create `hooks/useMenu.ts` from `features/desktop/useStartMenu.ts` until T002 passes. Use it in `components/StartMenu/StartMenu.tsx`, and delete `features/desktop/useStartMenu.ts`. All existing tests in `components/StartMenu/StartMenu.test.tsx` still pass
- [X] T004 [P] Write failing tests in `features/theme/placeMenu.test.ts` for the contract of `placeMenu`: below the button when it fits; above when it only fits there; otherwise on the side with the most room with `maxHeight` equal to that room; the left sides are equal, and near the right edge the menu moves left until it fits; a menu wider than the area starts at its left side; a button that is partly outside the area. Go through many places of the button and check each time that the menu is inside the area and does not cover the button
- [X] T005 Create `features/theme/placeMenu.ts` until T004 passes
- [X] T006 [P] Write failing tests in `components/DraggableWindow/DraggableWindow.test.tsx` for `height="auto"`: the window is as high as its content, also below the 150 px that is the minimum for other windows; it follows content that changes; in Win98 the outline while dragging has the size of the window; the limits at the edges use the real height
- [X] T007 Allow `height: number | "auto"` in `features/windows/appDefinitions.tsx` and `components/DraggableWindow/DraggableWindow.tsx`, and let `features/windows/useWindowDrag.ts` also give the measured size while dragging, until T006 passes. No window uses `"auto"` yet
- [X] T008 [P] In `features/theme/types.ts` rename `themeSwitcher.option` to `themeSwitcher.kind` and `themeSwitcher.optionActive` to `themeSwitcher.kindOpen`, and add the glyph `check`. Do the same in every file in `features/theme/themes/`: a pixel check mark in `pixelGlyphs` and a smooth one in `smoothGlyphs` of `shared.ts`, and one in each definition that has its own symbols. Update the tables "Theme switcher", "Glyphs", "Icons", `system.family` and `project.label` in `docs/style-core.md`, with the rule that an open button differs "by more than colour" (research R4). `components/ThemeSwitcher/ThemeSwitcher.tsx` uses the new names for its tiles until T013. `features/theme/styleCore.server.test.ts` passes

**Checkpoint**: `npm run typecheck`, `npm run lint` and the tests above pass. The site looks the same.

---

## Phase 3: User Story 1 - The visitor sees at once what kinds of systems there are (P1) 🎯 MVP

**Goal**: four buttons with a logo, each with a menu of its styles, in the look of all 32 styles.

**Independent test**: open the site, press each of the four buttons and choose a style of each kind.

- [X] T009 [P] [US1] Make `public/icons/kinds/windows.png`, `macintosh.png`, `linux.png` and `other.png` (research R6): 96 × 96 px, transparent, at most 30 KB, with a white outline of about 1.5 px as shown at 36 px. Draw the apple as one plain dark apple in the shape of the white one in `public/icons/macYosemite/TaskbarLogo.png`, not from the drawn examples of the layouts, where it is a copy from Simple Icons. The penguin comes from those examples; the flag from `public/icons/WinXP/TaskbarLogo.png`; `other.png` from the start logos of `chromeOs`, `amiga`, `nextStep` and `beOs`, two by two. The flag and those four also get a line `#222222` of about 1 px inside the outline. Extend `features/theme/iconFiles.server.test.ts` with these four files: PNG, size, weight and all different
- [X] T010 [P] [US1] Add `logo` to every group in `features/theme/themeFamilies.ts`, and change the names in `content/en.ts` to "Windows", "Mac", "Linux" and "Various". Extend `features/theme/themeFamilies.test.ts`: the order of the kinds, "every style is in exactly one kind", and a logo for each
- [X] T011 [US1] Rewrite `components/ThemeSwitcher/ThemeSwitcher.test.tsx` with failing tests: at the start only the line with the present style and four buttons in their order, with name and logo, and no style and no logo of a style in the page; a press shows exactly the styles of that kind, from old to new, with full name and year; another button changes the menu, so there is never more than one; the same button, a press outside, Escape and a new size of the browser window close it without changing the style; choosing a style changes the style and closes the menu; there are no headings; with the logos held back, the names are there at once, and no button, line or window moves when the logos arrive. Put the switcher in an element with `data-window-layer`
- [X] T012 [US1] Create `components/ThemeSwitcher/ThemeMenu.tsx` and `ThemeMenu.module.css` (research R1, R2, R4): an empty wrapper with `popover="manual"` that resets the colours, border and margin of the browser, with `startMenu.panel` and `startMenu.list` with `controls.scrollbar` inside it. Every style is one line of about 38 px with room for the mark, its logo of 32 × 32 px, its name and its year. Call `showPopover` only when it exists, then place the wrapper with `placeMenu` inside the window layer; the list scrolls when it is higher than `maxHeight`. Mark the layer with `data-window-layer` in `components/Desktop/Desktop.tsx`. Attributes as in the contract
- [X] T013 [US1] Rewrite `components/ThemeSwitcher/ThemeSwitcher.tsx` and `ThemeSwitcher.module.css`: the line with the present style and a row of four equal buttons with gaps of 6 px, the logo of 36 px above the name, each with its own `useMenu` area and directly followed by its menu. One state `ThemeFamily | null`. Give the theme switcher `height: "auto"` in `features/windows/appDefinitions.tsx`; its width stays 344 px. T011 passes
- [X] T014 [US1] Let `chooseTheme` in `cypress/support/windows.ts` open the right menu first, with its own list of the kind of every style, not the one of the site. In `cypress/e2e/startMenu.cy.ts` move the part "themes" to a new `cypress/e2e/themeSwitcher.cy.ts`, take out the check of the space between tiles, and in "shows only project icons on the desktop" replace the check on tiles by one on the four buttons
- [X] T015 [P] [US1] Give the 11 Windows styles in `features/theme/themes/win*.ts` a pressed look for `themeSwitcher.kind` where it is missing, and a `themeSwitcher.kindOpen` that differs in form or by at least 3:1 in lightness. Windows Vista, 7 and 8 need an edge for this
- [X] T016 [P] [US1] The same for the 6 Mac styles: `macSystem1.ts`, `classicMac.ts`, `macOsX.ts`, `macLeopard.ts`, `macYosemite.ts` and `macBigSur.ts` in `features/theme/themes/`. Mac OS X and Mac OS X Leopard need an edge
- [X] T017 [P] [US1] The same for the 5 Linux styles: `ubuntu804.ts`, `ubuntu2404.ts`, `fedora.ts`, `kubuntu.ts` and `linuxMint.ts` in `features/theme/themes/`. Ubuntu 8.04 and Kubuntu need an edge
- [X] T018 [P] [US1] The same for the 10 other styles: `amiga.ts`, `atariTos.ts`, `geos.ts`, `riscOs.ts`, `irix.ts`, `nextStep.ts`, `os2Warp.ts`, `beOs.ts`, `solarisCde.ts` and `chromeOs.ts` in `features/theme/themes/`
- [X] T019 [US1] Look at all 32 styles in a real browser at 1280 × 720: the four buttons (normal, pointed at, pressed, open, focused), the four logos, and a menu below and above its button. Watch the menus with round corners on one side (Windows XP, Vista and 7, Mac OS X and later). When those look wrong, add a part `themeSwitcher.menu` to the style core for all styles, with its row in `docs/style-core.md`. List the result per style in `verification.md`
- [X] T020 [US1] End-to-end tests in `cypress/e2e/themeSwitcher.cy.ts`: at the start only the four buttons, completely visible in every style at 1280 × 720 (SC-001); each kind shows its styles in order, with full names and years, 32 together; a style of each kind chosen with the mouse; every way to close, with the start menu in both directions, with dragging, minimizing and closing the window, and with a new size of the browser window; the menu inside the screen, clear of the bar and at most 4 px from its button, with the window near each of the four edges, and in a low browser window, where it scrolls (SC-004); the window does not move or change size when a menu opens; no logo of a style is requested before its kind is opened, except the present one (SC-003)
- [X] T021 [US1] Extend `cypress/e2e/styles.cy.ts` for all 32 styles, with one round through the styles for checks that need the same open menu: names and lines on one line and not cut off; contrast of 4.5:1 for the buttons and the menu when normal, pointed at (`cypress/support/hover.ts`), pressed and open; a button that looks different from normal when pointed at, pressed and open, and a line when pointed at; an open button that differs without its colours; every logo at least 3:1 with its button through its outline, its line or its main colour, read from the pixels of the picture. Put helpers for contrast in `cypress/support/contrast.ts`, and one that really holds the mouse button down in `cypress/support/hover.ts`

**Checkpoint**: every style can be found and chosen. This is already useful without the other stories.

---

## Phase 4: User Story 2 - The visitor tries several styles (P1)

**Goal**: the chosen style is marked and in view, and a visitor who comes back finds the same style.

**Independent test**: open one kind and choose all its styles, one after the other. Then reload the page.

- [X] T022 [US2] Write failing tests in `components/ThemeSwitcher/ThemeSwitcher.test.tsx`: only the line of the present style has `aria-pressed="true"` and the check mark; a kind without the present style has none; in a menu that is too low the chosen line is completely in view when it opens, for the first, a middle and the last style of a kind; after a choice the line names the new style, and the menu opens again with the new mark
- [X] T023 [US2] Add the check mark and the scrolling to the chosen line in `components/ThemeSwitcher/ThemeMenu.tsx`, after the menu has its place, without scrolling the window behind it. T022 passes
- [X] T024 [US2] End-to-end tests in `cypress/e2e/themeSwitcher.cy.ts`: every one of the 32 styles chosen with two presses, each time with the right desktop, line, mark and loaded logos (SC-002); the last style of Various in a low browser window is in view when its menu opens; after a reload the style is the same and only the four buttons are shown (SC-006). Keep the moved tests of an old saved "debug" style and of opening the window again

**Checkpoint**: stories 1 and 2 work together.

---

## Phase 5: User Story 3 - The visitor uses the keyboard or a screen reader (P2)

**Goal**: everything works without a mouse, with the right names and states.

**Independent test**: choose a style of another kind with only the keyboard, and check the names and states.

- [X] T025 [US3] Write tests in `components/ThemeSwitcher/ThemeSwitcher.test.tsx`: Enter and Space open and close a menu while the focus stays on its button; Tab goes to the first style, through all of them, and after the last one to what follows the button, and then the menu is gone; Shift+Tab from the first style goes back to the button and keeps the menu open; after a choice and after Escape the focus is on the button; styles of closed menus are not in the page; each button has exactly the name of its kind, with `aria-expanded`; the menu is a group with that name; logos have an empty `alt`
- [X] T026 [US3] Correct `components/ThemeSwitcher/ThemeSwitcher.tsx` and `ThemeMenu.tsx` until T025 passes. Break the order of Tab and the return of the focus once each, to see that the tests notice
- [X] T027 [US3] End-to-end tests: in `cypress/e2e/themeSwitcher.cy.ts` choose a style of another kind with only the keyboard, and close with Escape; in `cypress/e2e/styles.cy.ts` replace the tiles in "shows where the keyboard focus is in every style" by a closed button, the open button, a normal line and the chosen line

**Checkpoint**: all stories work.

---

## Phase 6: Finish

- [X] T028 Sabotage every new or changed end-to-end test, and record what was broken and how each failed in `specs/010-theme-switcher-families/verification.md` (FR-025). Combine sabotages that break different tests in one build, and undo all of them. The other end-to-end tests that use the changed `chooseTheme` need no sabotage: what they check did not change
- [X] T029 [P] Update `README.md` (the four logos in the credits with their real source: the flag is the original of Windows XP, the others were drawn for this project; and texts about the theme switcher) and `docs/backlog.md` (spec 010 is done; #21 and the numbers in the recommended order that are now taken), and read `docs/style-core.md` once more, with its steps for adding a style (FR-021). Delete the drawn examples of the layouts, and take the references to them out of the other documents of this spec
- [X] T030 Walk through `specs/010-theme-switcher-families/quickstart.md` by hand on the production build and record it in `verification.md`
- [X] T031 All checks once: `npm run lint`, `npm run typecheck`, `npm run format:check`, all Vitest tests, the build, all end-to-end tests and Lighthouse. Checks that do not depend on each other run at the same time, but Lighthouse runs alone, because other work lowers its scores. Record the results in `verification.md`, and compare the median of three local Lighthouse runs with the local one of T001
- [X] T032 One commit with the documents, code and tests of this spec, and one push to `Development`. Then check that the pipeline is green, and compare its Lighthouse scores with the pipeline run of T001. Report that result to the maintainer; it goes into `verification.md` with the next commit, not with a push of its own

---

## Dependencies

- Phase 2 blocks all stories. In it, T003 needs T002, T005 needs T004, and T007 needs T006.
- **US1**: T011 needs T008 and T010. T012 needs T003, T005 and T011. T013 needs T007, T009 and T012. T014 needs T013. T015 to T018 need T008 and are easier to judge after T013. T019 needs T013 and T015 to T018. T020 and T021 need T014 and T019.
- **US2** needs T013 and T014. **US3** needs T013 and T014, and T027 also needs T023 for the chosen line. US2 and US3 change the same files, so they come after each other.
- Phase 6 needs all stories. T030 and T031 come after T028 and T029, and T032 is last.

## Parallel Work

- **Phase 2**: T002, T004, T006 and T008 at the same time, then T003, T005 and T007.
- **US1**: T009 and T010; later T015, T016, T017 and T018, each with its own files.
- **End-to-end**: T020 and T021 are in different files, and their runs only read, so both can run at the same time.
- **Finish**: T029 next to T028.

## Strategy

1. **MVP**: phases 2 and 3. Four buttons, and every style can be found and chosen.
2. Phase 4 adds the mark and the chosen style in view.
3. Phase 5 proves the keyboard and the screen reader; most of that already comes from `useMenu` and the place of the menu in the page.
4. Phase 6 proves the tests and delivers everything in one commit.
