# Tasks: DO NOT PRESS and Notepad

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/desktop.md](./contracts/desktop.md), [quickstart.md](./quickstart.md)

**Tests**: requested (FR-029 to FR-031, constitution IX). **Commits**: none in between; one commit and one push at the end.

## Phase 1: Setup

- [x] T001 Create `verification.md`, with the Lighthouse scores of the site before this spec (median of three local runs)

## Phase 2: Foundational

- [x] T002 In `features/windows/types.ts`, `windowReducer.ts` and `useWindowManager.ts` add the types `notepad` and `error`, opening a window with a message and a place, the next active error window after closing, and closing all error windows; with tests
- [x] T003 In `components/DesktopIcon/DesktopIcon.tsx` open with Enter, show a theme icon of choice and tell when the icon is pointed at or focused; with tests

## Phase 3: User Stories 3 and 4 - Notepad (P1, P3)

- [x] T004 [US3] Add `icons.files.notepad` to `features/theme/types.ts`, all styles and `docs/style-core.md`, and draw `public/icons/<style>/Notepad.png` for 32 styles; extend `features/theme/iconFiles.server.test.ts`
- [x] T005 [US4] Create `features/notepad/note.ts` with tests: keep, restore, remove when empty, and a browser that does not store
- [x] T006 [US3] Create `components/apps/NotepadApp/` with tests, add it to `features/windows/appDefinitions.tsx`, and put `Notepad.exe` on the desktop in `components/Desktop/Desktop.tsx`

## Phase 4: User Story 1 - Error windows (P1)

- [x] T007 [P] [US1] Put the 40 messages in `content/en.ts`, and create `features/errors/pickMessages.ts` with tests
- [x] T008 [P] [US1] Add the places of the ten windows to `features/windows/windowPlacement.ts` with tests
- [x] T009 [P] [US1] Draw `public/icons/doNotPress.png` and `public/icons/error.svg`
- [x] T010 [US1] Create `components/apps/ErrorApp/` and `features/errors/useErrorSeries.ts` with tests, and put `DO NOT PRESS.exe` on the desktop

## Phase 5: User Story 2 - Sounds (P2)

- [x] T011 [US2] Make the 26 files in `public/sounds/`, with the source and licence of the original in `README.md`
- [x] T012 [US2] Add `sounds.error` to `features/theme/types.ts`, all styles and `docs/style-core.md`; test the length, the loudness and a whole series of every file
- [x] T013 [US2] Create `features/errors/errorSound.ts` with tests, and use it in the series

## Phase 6: Finish

- [x] T014 End-to-end tests in `cypress/e2e/easterEgg.cy.ts` and `cypress/e2e/notepad.cy.ts`; change `cypress/e2e/startMenu.cy.ts`
- [x] T015 Look at both windows and the icons in all 32 styles
- [x] T016 Sabotage every new or changed end-to-end test and record it in `verification.md`
- [x] T017 Update `docs/style-core.md`, `docs/backlog.md` and `README.md`
- [x] T018 All checks once, Lighthouse after, and `quickstart.md`; record them in `verification.md`
- [ ] T019 One commit and one push to `Development`; check the pipeline

## Dependencies

T002 and T003 block all stories. T006 needs T004 and T005. T010 needs T007 to T009. T013 needs T010 to T012. Phase 6 needs all stories.
