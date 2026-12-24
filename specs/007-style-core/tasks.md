# Tasks: Style core and more faithful OS styles

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: The contract (US1)

- [ ] T001 [US1] Write the complete contract in `features/theme/types.ts`: metrics, typography, desktop, window, controls, glyphs, project, taskbar, start menu, icons
- [ ] T002 [US1] Let every component of the desktop read its look from the contract and its sizes from the metrics; remove looks from CSS modules and unused styles from `app/globals.css`
- [ ] T003 [US1] Write `docs/style-core.md`: parts, states, sizes, glyphs, icons, steps for a new style, reference sheets
- [ ] T004 [US1] Test in `features/theme/styleCore.server.test.ts` that the document and the definitions list the same parts; show that it fails for a missing and for an extra part

## Phase 2: The three styles (US2, US3)

- [ ] T005 [US2] Mark the window in front as active in `WindowFrame`; measure the grab area between left and right buttons in `features/windows/windowPlacement.ts`, with tests
- [ ] T006 [P] [US2] Add the fonts to `public/fonts/` with their licences, and the scrollbar arrows
- [ ] T007 [P] [US3] Draw a program icon for each style; make the background of the XP start logo transparent
- [ ] T008 [US2] Write `features/theme/themes/win98.ts` again from its reference sheet
- [ ] T009 [US2] Write `features/theme/themes/winXp.ts` again from its reference sheet
- [ ] T010 [US2] Write `features/theme/themes/classicMac.ts` again from its reference sheet
- [ ] T011 [US2] Look at every style in a real browser and correct it

## Phase 3: Tests and close-out

- [ ] T012 End-to-end tests in `cypress/e2e/styles.cy.ts`; adjust existing tests where the bar moved; sabotage each new test and record it in `verification.md`
- [ ] T013 Update `README.md`, the credits and `docs/backlog.md`
- [ ] T014 Lint, types, formatting, Vitest, build and the full Cypress suite once; record in `verification.md`
- [ ] T015 Commit and push `007-style-core` only

## Phase 4: More styles, only within the usage limit (US4)

- [ ] T016 [US4] Add a new style with the steps of `docs/style-core.md`, and correct the document where the steps were not enough
