# Tasks: More styles of real operating systems

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md)

Every style task means: the definition in `features/theme/themes/`, the name in `features/theme/themeNames.ts` and
`features/theme/themes/index.ts`, six icons in `public/icons/<style>/`, arrows or a wallpaper when the system has them,
and a reference sheet in `docs/style-core.md`.

## Phase 1: Setup

- [x] T001 Make the branch `009-more-os-styles` in its own worktree and install the locked packages

## Phase 2: Foundational

- [x] T002 Add `system.family` ("Exactly one" of windows, macintosh, linux, other) and `system.year` to `features/theme/types.ts`, `docs/style-core.md` and the five present styles
- [x] T003 [P] Put what many styles share in `features/theme/themes/shared.ts`: icon paths, usual sizes, symbols, modern scrollbar

## Phase 3: User Story 3 - Find a style among many (P1)

**Goal**: groups, years, the present style in view. **Independent test**: works with the five present styles.

- [x] T004 [US3] Write `themeGroups` in `features/theme/themeFamilies.ts` with `features/theme/themeFamilies.test.ts`: every name in exactly one group, ordered by year
- [x] T005 [US3] Show groups with headings, years and the chosen tile in view in `components/ThemeSwitcher/ThemeSwitcher.tsx`, its CSS module, `content/en.ts` and the window size in `features/windows/appDefinitions.tsx`
- [x] T006 [US3] Component test in `components/ThemeSwitcher/ThemeSwitcher.test.tsx`

## Phase 4: User Story 1 - Windows and the Mac (P1)

**Goal**: 12 styles. **Independent test**: choose each and compare it with its reference sheet.

- [x] T007 [P] [US1] Windows 1.0, 3.1, 95 and 2000 in `features/theme/themes/`
- [x] T008 [P] [US1] Windows Vista, 8, 10 and 11 in `features/theme/themes/`
- [x] T009 [P] [US1] Macintosh System 1, Mac OS X Leopard, OS X Yosemite and macOS Big Sur in `features/theme/themes/`

## Phase 5: User Story 2 - Linux and the forgotten systems (P2)

**Goal**: 15 styles. **Independent test**: as in phase 4.

- [x] T010 [P] [US2] Ubuntu 8.04, Ubuntu 24.04, Fedora, Kubuntu and Linux Mint in `features/theme/themes/`
- [x] T011 [P] [US2] Amiga Workbench 1.0, Atari TOS, GEOS and RISC OS 3 in `features/theme/themes/`
- [x] T012 [P] [US2] NeXTSTEP, IRIX, Solaris 9 with CDE, OS/2 Warp 4, BeOS R5 and ChromeOS in `features/theme/themes/`

## Phase 6: Tests and close-out

- [x] T013 Give `originals` in `cypress/e2e/styles.cy.ts` and `fullNames` in `cypress/support/windows.ts` the new systems; add end-to-end tests for the groups, the chosen tile in view and a new style that stays after a reload
- [x] T014 Look at every style in a real browser with two windows, the menu, a project and the form, and correct it
- [x] T015 Sabotage every new or changed end-to-end test and record it in `specs/009-more-os-styles/verification.md`
- [x] T016 Measure the size of the page before and after, and the Lighthouse scores
- [x] T017 Bring in spec 008 when it is on `Development`, and fill in `versions` and its sizes for the new styles
- [x] T018 Update `README.md`, its credits and `docs/backlog.md`
- [x] T019 Lint, types, formatting, Vitest, build and the full Cypress suite once; record them in `verification.md`
- [x] T020 One commit, and push only the branch `009-more-os-styles`

## Dependencies

- Phase 2 comes before everything. Phases 3, 4 and 5 do not need each other. Phase 6 needs all of them.
- Parallel: T007 to T012 touch different files, apart from the two lists of names.

## Strategy

The smallest useful result is phase 2, 3 and 4: twelve styles that can be found. Phase 5 adds the rest.
