---
description: "Task list for spec 004: window dragging"
---

# Tasks: Window Dragging

**Input**: Design documents from `specs/004-window-dragging/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/window-dragging.md, quickstart.md

**Tests**: Requested (FR-013, FR-014, FR-015; constitution IX). Every new or changed E2E test is sabotaged locally and logged in `specs/004-window-dragging/verification.md`.

**Metrics**: every new E2E test for a visitor flow logs its time with `logFlowMetric` (`Desktop: drag …`), like the existing desktop tests.

**Running E2E tests**: always against `npm run build:test` + `npm run start:test`, never the development server. A sabotage needs a fresh build. Combine sabotages that break different tests in one build.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no unfinished dependencies)
- **[Story]**: the user story the task belongs to

## Phase 1: Setup

- [X] T001 Create branch `004-window-dragging` from `Development` and create `specs/004-window-dragging/verification.md` with the sections "Local results", "Sabotage log", "Lighthouse baseline vs result" and "Manual quickstart scenarios"
- [X] T002 Record the baseline in `specs/004-window-dragging/verification.md`: the Lighthouse scores of the latest successful CI run on `Development` code (PR #64, run 45737336312), and a local run of `npm run test:components` and the existing Cypress suite, all green before the first code change
- [X] T003 [P] Add `define: { "process.env.DRAGGABLE_DEBUG": "undefined" }` with a one-line reason to `vitest.config.ts`, so tests can render `react-rnd` (research R6)

---

## Phase 2: Foundational (blocks all stories)

**Purpose**: Dragging runs on our own hook, with positions in the window manager. Limits, new ghosts and the finer grab rules follow per story.

- [X] T004 [P] In `features/windows/types.ts` add `Position = { x: number; y: number }`, `position?: Position` on `WindowState` ("`undefined` until the window has been shown for the first time") and the action `{ type: "move"; id: string; position: Position }`
- [X] T005 Write failing tests for `move` in `features/windows/windowReducer.test.ts`: changes only that window's position; keeps z-index, active window and minimized state; returns the same state object for an equal position and for an unknown id; position survives minimize and focus; a closed window's position is gone
- [X] T006 Implement `move` in `features/windows/windowReducer.ts` until T005 passes
- [X] T007 Add `moveWindow(id, position)` to `features/windows/useWindowManager.ts` and a test for it in `features/windows/useWindowManager.test.tsx`
- [X] T008 [P] Put `--taskbar-height: 60px` on `:root` in `app/globals.css` and use it for the height in `components/Taskbar/Taskbar.module.css`
- [X] T009 Create `components/Desktop/Desktop.module.css` with `.windowLayer` (absolute; top, left and right 0; bottom `var(--taskbar-height)`; `pointer-events: none`; no z-index or other property that creates a stacking context). In `components/Desktop/Desktop.tsx` render the windows inside `<div data-cy="window-layer">` with that class, and add `overflow-clip` to the desktop element (research R5)
- [X] T010 Create `features/windows/useWindowDrag.ts` following the contract: starts on `pointerdown` for the primary pointer and left button, inside `.window-title-bar` and outside `button`; listens for `pointermove` and `pointerup` on `window` only while pressed; calculates the position from the start of the drag, not from the previous event; exposes `dragPosition` (`null` when not dragging); calls `onDragEnd` once per drag and never without movement; removes its listeners on unmount
- [X] T011 Create `components/DraggableWindow/DraggableWindow.module.css` with `.window { pointer-events: auto; }` and change `components/DraggableWindow/DraggableWindow.tsx`: new props `position` and `onMove`; `Rnd` with `disableDragging`, a controlled `position`, `data-cy="draggable-window"`, and `data-dragging` only during a drag; `onPointerDown` replaces `onMouseDown` and calls `onFocus` and the hook; remove `bounds`, `cancel`, `dragHandleClassName`, `onDragStart`, `onDragStop` and `onResizeStop`; report the starting position through `onMove` in a layout effect on mount; keep using `definition.window.dragging` until US3
- [X] T012 Pass `position={window.position}` and `onMove={(position) => moveWindow(window.id, position)}` in `components/Desktop/Desktop.tsx`
- [X] T013 Create `cypress/support/windows.ts`: move `windowOfType`, `taskbarEntryFor`, `zIndexOf` and `openApp` out of `cypress/e2e/desktop.cy.ts` (which imports them; its steps and checks do not change). Add `startDrag`, `moveDrag` and `endDrag`, which send `PointerEvent`s with `isPrimary`, `button` and `buttons` set; the press goes to the element that `document.elementFromPoint` returns, so covered or wrong elements are noticed. Add `visibleShare`, which calculates the visible part of a window from page rectangles, without application code (research R9)
- [X] T014 Run the existing Cypress suite in `cypress/e2e/` against a fresh `build:test`; everything passes with unchanged checks

**Checkpoint**: windows drag as before on the new base, and existing tests pass.

---

## Phase 3: User Story 1 — Partly off screen, always recoverable (P1) 🎯 MVP

**Goal**: Windows may stick out left, right and at the bottom, with at least half of their area and a usable part of the title bar visible.
**Independent test**: Drag a window as far as possible to every edge and corner, check the visible part, and drag it back to the middle.

- [X] T015 [P] [US1] Write failing tests in `features/windows/windowPlacement.test.ts` for `clampWindowPosition`: every edge; both lower corners (total area at least 50%, not 50% per direction); an allowed position is returned unchanged; applying it twice changes nothing; small steps along a limit never jump; "At least 24 pixels of the width of the grab area MUST stay visible" with a narrow window; title bar never below the work area; a window larger than the work area (818 × 628 in 380 × 400); a work area smaller than the title bar. Also test `getStartPosition` for `default` and `right`
- [X] T016 [US1] Implement `getStartPosition`, `clampWindowPosition`, `minVisibleShare`, `minVisibleGrabWidth` and `measureWindow(element)` in `features/windows/windowPlacement.ts` by the five rules in `specs/004-window-dragging/contracts/window-dragging.md`, until T015 passes. `measureWindow` reads the window, `.window-title-bar` and the first button from the page
- [X] T017 [US1] Apply the limits in `features/windows/useWindowDrag.ts`: remember the last wanted position; on every move, on a browser `resize` during the drag and when the drag ends, measure the window and its layer again and limit that position, so `dragPosition` and the position given to `onDragEnd` are always allowed
- [X] T018 [US1] In `components/DraggableWindow/DraggableWindow.tsx` use `getStartPosition` (remove the local `getStartX`), and limit the position in the layout effect on mount and on the browser's `resize` event; call `onMove` only when the position changes
- [X] T019 [US1] Create `components/DraggableWindow/DraggableWindow.test.tsx` (inside `ThemeProvider` and a layer of fixed size): dragging past a limit stops there; overshooting and coming back only moves the window again at the point where it was grabbed; a smaller browser moves the window back within the limits; a layer that gets smaller during a drag limits the ghost at once, and a release without another move stores an allowed position; an allowed position does not trigger `onMove` on resize
- [X] T020 [US1] Create `cypress/e2e/windowDragging.cy.ts` with "keeps at least half of a window visible at every edge" (left, right, bottom; at the top the title bar stops at 0; title bar fully above the taskbar) and "keeps at least half of a window visible in a lower corner", each ending with one drag that brings the window fully back, and with a check at each limit that the page has not grown (`scrollWidth` and `scrollHeight` of the document equal its client size). Also add "does not scroll the desktop to a field that is off screen": drag the contact window to the bottom limit, focus its send button (then below the screen), and check that `scrollLeft` and `scrollTop` of the document, `main` and the desktop are 0 and the taskbar has not moved
- [X] T021 [US1] Add "moves windows back when the browser gets smaller" to `cypress/e2e/windowDragging.cy.ts`: drag a window to the right limit, use a smaller `cy.viewport`, check the visible share and drag it back
- [X] T022 [US1] Sabotage T020 and T021 (skip rule 4 so the corner allows too much; put the old rectangular limit back; remove `overflow-clip`; replace it with `overflow-hidden` for the focus test; ignore `resize`), confirm each intended failure, restore, and log it in `specs/004-window-dragging/verification.md`

**Checkpoint**: US1 works and is tested on its own.

---

## Phase 4: User Story 2 — Grab a window anywhere on its title bar (P1)

**Goal**: The whole title bar starts a drag, buttons and content never do, and a drag always ends cleanly.
**Independent test**: Try to drag from the title, the empty bar, both buttons and the content.

- [X] T023 [US2] Extend `components/DraggableWindow/DraggableWindow.test.tsx` with tests for the grab rules (those that T010 already covers pass at once; the interruption and touch tests must fail first): no drag from a button, the content, the right mouse button or a second pointer; `pointercancel`, `blur` and a move without a pressed button end the drag at the last allowed position and later movement is ignored; `onFocus` is called when a drag starts; closing the window during a drag leaves no listeners behind; real touch input (through `cdp()` and `Input.dispatchTouchEvent`) drags the window; both buttons still work with a real click, Enter and Space (Cypress cannot send real key presses to the page)
- [X] T024 [US2] Complete `features/windows/useWindowDrag.ts` until T023 passes: end the drag on `pointercancel`, on `blur` and on a `pointermove` with `buttons === 0`; ignore other pointers during a drag
- [X] T025 [P] [US2] Add `touch-action: none` to `.titleBar` in `components/WindowFrame/WindowFrame.module.css`, so touch drags do not scroll the page
- [X] T026 [US2] Add to `cypress/e2e/windowDragging.cy.ts`: "drags from the title, the empty title bar and the gap between the buttons" (the grabbed point stays under the pointer, 1 px tolerance), "does not drag from the buttons or the content" (and both buttons still work with a click), and "brings a dragged window to the front" (z-index and active taskbar entry)
- [X] T027 [US2] Sabotage T026 (allow drags from buttons; allow drags from the content; only start on the title text; do not focus on press), confirm each intended failure, restore, and log it in `specs/004-window-dragging/verification.md`

**Checkpoint**: US1 and US2 work; this is the smallest version worth releasing.

---

## Phase 5: User Story 3 — See a ghost while dragging (P2)

**Goal**: Win98, classicMac and debug drag an empty outline while the window stays in place; WinXP drags a see-through window.
**Independent test**: In every theme, drag one of two overlapping windows and compare before, during and after.

- [X] T028 [US3] In `features/theme/types.ts` replace `window.dragging` with `window.ghost: { kind: "translucent" | "outline"; className: string }`, and give each theme in `features/theme/themes/win98.ts`, `classicMac.ts`, `debug.ts` (outline) and `winXp.ts` (translucent) its own ghost. Outlines combine a dark and a light line (research R7); debug gets a valid dotted `#00ffff` outline, which resolves #47
- [X] T029 [US3] Add `.outline` to `components/DraggableWindow/DraggableWindow.module.css`: absolute at the top left of the layer, `pointer-events: none`, border included in its size, z-index above all windows and below the taskbar's 10000
- [X] T030 [US3] In `components/DraggableWindow/DraggableWindow.tsx` branch on `ghost.kind` only: translucent moves the window to `dragPosition` and adds the ghost classes to it; outline keeps the window at `position` with its normal look and renders `<div data-cy="window-ghost" aria-hidden="true">` with the drawn size of the window at `dragPosition`
- [X] T031 [US3] Extend `components/DraggableWindow/DraggableWindow.test.tsx`: the ghost appears at the first movement and not on a press alone; it is gone after release and after `blur`; with an outline the window stays in place until release and then lands exactly on the outline; with a translucent ghost the window itself moves and there is no outline element; the content of the window does not render again during a drag (count the renders of a test child)
- [X] T032 [US3] Add to `cypress/e2e/windowDragging.cy.ts`: "drags an outline and leaves the window in place" for Win98, classicMac and debug (one outline, same size as the window, empty, window lands on it; its z-index is higher than that of every window and lower than that of the taskbar, because a check of the topmost element cannot see an outline that ignores the pointer), "drags a see-through window in WinXP" (opacity below 1 during the drag and 1 after it; the other window unchanged), "shows no ghost for a click on the title bar" and "keeps windows in place when the theme changes"
- [X] T033 [US3] Sabotage T032 (move the window together with the outline; keep the ghost after release; give the outline a z-index below the windows; empty the WinXP ghost classes; show the ghost on press; reset the position on a theme change), confirm each intended failure, restore, and log it in `specs/004-window-dragging/verification.md`

**Checkpoint**: every theme has its own ghost.

---

## Phase 6: User Story 4 — A minimized window returns to its place (P3)

**Goal**: A restored window is where it was; a reopened window is at its starting position.
**Independent test**: Drag a window, minimize it, restore it and compare its position.

The code for this story comes from the window manager position (T004–T012) and the limit on mount (T018). This phase proves it and repairs what the tests find.

- [X] T034 [US4] Extend `components/DraggableWindow/DraggableWindow.test.tsx`: mounting with a stored `position` uses it instead of the starting position; mounting with a stored position that is no longer allowed reports the nearest allowed one. Fix `components/DraggableWindow/DraggableWindow.tsx` if a test fails
- [X] T035 [US4] Add to `cypress/e2e/windowDragging.cy.ts`: "restores a minimized window where it was" (same position within 1 px, in front), "restores a minimized window within a smaller browser", and "opens a closed window at its starting position"
- [X] T036 [US4] Sabotage T035 (do not pass `position` to the window; skip the limit on mount; keep the position of a closed window for the next one of the same type), confirm each intended failure, restore, and log it in `specs/004-window-dragging/verification.md`

**Checkpoint**: all stories work.

---

## Phase 7: Polish & Close-out

- [X] T037 Search `components/`, `features/` and `cypress/` for leftovers of the old approach (`window.dragging`, `outline-dotted-[`, `getStartX`, `bounds="parent"`) and remove them
- [X] T038 [P] Change the windowing line in `.specify/memory/constitution.md` with `/speckit-constitution` (PATCH): `react-rnd` is the window container; dragging is handled in `features/windows/`
- [X] T039 [P] Update `docs/backlog.md`: mark #23 and F-7 (#47) as done in spec 004; note under #21 and #32 that `react-rnd` is now only the window container; add spec 004 to the summary and the recommended order, and give the later suggested specs (About Me and up) their new numbers, there and in each item
- [X] T040 [P] Add dragging to the Cypress row of the test table in `README.md`
- [X] T041 Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:components`, then `npm run build:test` with the full Cypress suite; all pass; record the numbers in `specs/004-window-dragging/verification.md`
- [X] T042 Walk through the ten manual scenarios in `specs/004-window-dragging/quickstart.md` and note each result in `specs/004-window-dragging/verification.md`; leave feel (smoothness, outline visibility per theme) to the maintainer and say which scenarios they still have to try
- [X] T043 Commit in small batches, get the maintainer's approval, push once and open a pull request to `Development`; the full pipeline in `.github/workflows/main.yml` is green
- [X] T044 Compare the Lighthouse scores of that run with the baseline from T002 in `specs/004-window-dragging/verification.md`; no category is lower
- [ ] T045 After the merge, and with the maintainer's approval of the text, comment on and close issues #23 and #47, and set the status in `specs/004-window-dragging/spec.md` to Implemented

---

## Dependencies & Execution Order

- Setup (T001–T003) → Foundational (T004–T014) → stories → Polish.
- **US1** needs only Foundational.
- **US2** needs Foundational. Its interruption tests check "the last allowed position", so do it after US1.
- **US3** needs Foundational; its ghosts follow the limits from US1.
- **US4** needs T018 from US1 for the limit on restore.
- Within a story: unit and component tests → code → E2E tests → sabotage.
- Most stories change `DraggableWindow.tsx`, its test and `windowDragging.cy.ts`, so work through them in order, not side by side.

## Parallel Opportunities

- Setup: T003 next to T001 and T002.
- Foundational: T004 and T008 together; T013 while T010–T012 are in progress.
- US1: T015 can be written while the foundation is being tested (T014).
- US2: T025 next to T023 and T024.
- Polish: T038, T039 and T040 together.

### Example: Foundational

```text
Task: "T004 Position and move action in features/windows/types.ts"
Task: "T008 Shared taskbar height in app/globals.css and Taskbar.module.css"
```

## Implementation Strategy

1. **Base first**: after T014 nothing should look different, except that windows are no longer held inside the screen. That is only the case on this branch, until US1 adds the limits.
2. **MVP**: US1 and US2 together. Limits without reliable grabbing, or the other way round, are not worth releasing.
3. **Then** US3 (ghosts) and US4 (minimize).
4. **One push**: everything ships in one pull request; stories are commits, not separate pushes.
