# Tasks: Games on the desktop

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/games.md](./contracts/games.md), [quickstart.md](./quickstart.md)

**Tests**: requested (FR-030 to FR-032, constitution IX). **Commits**: none in between; one commit and one push at the end.

## Phase 1: Setup

- [x] T001 Create `specs/013-desktop-games/verification.md` with the Lighthouse scores before this spec (those after spec 012: the site did not change since)
- [x] T002 Move the trial to `tools/pinball/` (`web.patch`, `build.sh`, `README.md`), build it, and put `pinball.js`, `pinball.wasm`, `pinball.data` and `LICENSE.txt` in `public/pinball/`
- [x] T003 [P] Leave `public/pinball/` out of `eslint.config.mjs`, and out of the session check in `proxy.ts`
- [x] T004 [P] Make `public/icons/games/pinball.png` (the original), `minesweeper.png` and `snake.png`: PNG of 96 × 96, at most 30 KB; extend `features/theme/iconFiles.server.test.ts`

## Phase 2: Foundational

- [x] T005 Create `features/games/types.ts` and `features/games/games.ts`: the fixed facts of each game, with levels, `better`, `unit` and `rules`
- [x] T006 [P] Create `features/games/finishedRounds.ts` with tests: "A receiver that throws does not stop the others or the game"
- [x] T007 Create `features/games/Round.ts` and `roundStore.ts` with tests: one round per window id, dropped when its window is gone; time without pauses, "at most 1 second per step"
- [x] T008 Add the windows `pinball`, `minesweeper` and `snake` to `features/windows/types.ts` and `features/windows/appDefinitions.tsx`, tell an app whether its window is active, and show the picture of a game in `components/WindowIcon/WindowIcon.tsx`
- [x] T009 Put all texts of the games in `content/en.ts`

## Phase 3: User Story 2 - Leave a game and come back (P1)

**Goal**: a round waits when the visitor leaves it. **Independent test**: pausing with a small test round, without a real game.

- [x] T010 [US2] Create `features/games/useRound.ts` with tests: another window, taken off the page, hidden page, "Continue"
- [x] T011 [US2] Create `components/GameFrame/` with tests: buttons, status line, covers for pause, controls, results and end

## Phase 4: User Story 1 - Pinball (P1)

**Goal**: the original table in a window. **Independent test**: open it, launch a ball and get points.

- [x] T012 [US1] Create `features/pinball/pinballTable.ts` and `PinballRound.ts` with tests on the real program: progress, failure and trying again, pause, sound, points, end of a round, cheats, keys of other fields
- [x] T013 [US1] Create `components/apps/PinballApp/` and put `Pinball.exe` on the desktop in `components/Desktop/Desktop.tsx`; drop the rounds of closed windows
- [x] T014 [US1] Create `config/games.ts` and use it in `next.config.ts` and on the desktop, with tests for on and off

## Phase 5: User Story 3 - Best results (P2)

**Goal**: the five best per game and level. **Independent test**: report rounds by hand and read the list.

- [x] T015 [US3] Create `features/games/bestResults.ts` with tests: "best first; with equal results the oldest first", at most five, damaged and refused storage, a second tab, other rules
- [x] T016 [US3] Show the list in `components/GameFrame/`, with the new result marked

## Phase 6: User Story 4 - Minesweeper (P2)

**Goal**: win and lose on three levels. **Independent test**: a prepared field.

- [x] T017 [P] [US4] Create `features/minesweeper/field.ts` with tests: 9 × 9 with 10, 16 × 16 with 40 and 30 × 16 with 99 mines; "placed at the first opened square, never on it"
- [x] T018 [US4] Create `components/apps/MinesweeperApp/` with tests: mouse, keyboard, levels, covered during a pause

## Phase 7: User Story 5 - Snake (P2)

**Goal**: eat, grow and lose. **Independent test**: a prepared row of food.

- [x] T019 [P] [US5] Create `features/snake/snake.ts` with tests: 20 × 20, "at most two" turns waiting, 6 squares per second plus 1 per 5 points, at most 14
- [x] T020 [US5] Create `components/apps/SnakeApp/` with tests

## Phase 8: Finish

- [x] T021 Test in `features/games/` that one receiver gets the rounds of all three games (SC-009)
- [x] T022 End-to-end tests in `cypress/e2e/games.cy.ts` and `cypress/e2e/pinball.cy.ts`; change `cypress/e2e/startMenu.cy.ts` and `components/Desktop/Desktop.test.tsx`
- [x] T023 Look at the three games in all 32 styles
- [x] T024 Sabotage every new or changed end-to-end test and record it in `verification.md`; check Pinball offline with a second build
- [x] T025 Update `docs/style-core.md`, `docs/backlog.md` and `README.md`
- [x] T026 All checks once, Lighthouse after, and `quickstart.md`; record them in `verification.md`
- [x] T027 One commit and one push to `Development`; check the pipeline

## Dependencies

Phases 1 and 2 block all stories. Story 2 blocks stories 1, 4 and 5, because every game uses the frame. T016 needs T015. T017 and T019 can be made at the same time, and next to story 1. Phase 8 needs all stories.

**Smallest useful release**: stories 1, 2 and 3 (Pinball with pause and best results).
