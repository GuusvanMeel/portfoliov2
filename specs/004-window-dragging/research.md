# Research: Window Dragging

The findings marked _tested_ were confirmed on 2026-12-24 with a throwaway Vitest browser test
(`react-rnd` 10.5.3, `react-draggable` 4.7.0), which has been removed.

## R1 — Who handles the dragging

- **Decision**: Keep `Rnd` as the window container with `disableDragging` and a controlled
  `position`. A hook in `features/windows/` handles the pointer.
- **Rationale**:
  - `Rnd` only accepts a rectangular limit. The 50% rule is not a rectangle: the further a window
    sticks out sideways, the less it may stick out at the bottom.
  - Correcting the position from `onDrag` does not work. During a drag `react-draggable` shows its
    own internal position, and the only way to refuse a move (`return false`) ends the drag.
  - An outline ghost needs the window to stay in place during the drag, while `Rnd` always moves it.
  - _Tested_: with `disableDragging`, `Rnd` follows a controlled position, passes `onPointerDown`
    on, and a press on a button does not move the window.
- **Alternatives considered**:
  - `Rnd` dragging with `bounds`: breaks FR-006 in the corners and cannot do an outline ghost.
  - Removing `react-rnd`: simplest code today, but resizing (#32) is planned with it and the choice
    of library belongs to #21.
  - Another drag library: a new dependency, and out of scope.

## R2 — Pointer events

- **Decision**: Pointer Events. `pointerdown` on the window; `pointermove`, `pointerup`,
  `pointercancel` and `blur` on the browser window, only during a drag. Only the primary pointer
  and the left button start a drag. A move without a pressed button ends the drag.
- **Rationale**: One code path for mouse, pen and touch. Listening on the browser window keeps the
  drag alive when the pointer leaves the window. The last rule catches a release that the browser
  never reported. Touch needs `touch-action: none` on the title bar (_tested_ with real touch input).
- `pointerdown` replaces `onMouseDown` for bringing a window to the front, because a touch drag
  sends no mouse events.
- **Alternatives considered**: `setPointerCapture`: not needed for this, and it throws for the
  synthetic events that Cypress sends.

## R3 — Calculating the limits

- **Decision**: First limit the horizontal position, then calculate how far down the window may go
  at that horizontal position. The formulas are in the [contract](./contracts/window-dragging.md).
- **Rationale**: Short, no iteration, and continuous, so a window glides along the limit without
  jumps. A calculation over 1.4 million combinations (4 window sizes, 6 work areas from 260×200 to
  1440×840) gave no violation of FR-005 to FR-007, and an allowed position never changed.
- **Effect to know**: a window dragged along the bottom towards a side moves up as it leaves the
  screen. Far into a corner it ends half off screen sideways and fully visible vertically.
- **Alternatives considered**: the mathematically nearest point (needs iteration, and the visitor
  would hardly see the difference); keeping the last allowed position (the window sticks and jumps
  with fast movement).

## R4 — Measuring

- **Decision**: Measure the window, title bar and button group from the page on mount, on every move
  of a drag, when the drag ends and when the browser size changes. The work area is the size of the window layer.
- **Rationale**: Sizes live in CSS modules (constitution III). Copies in TypeScript would drift. The
  defined sizes are not reliable either: the theme switcher is defined as 150 wide but is drawn at
  the minimum of 280.
- **Alternatives considered**: constants in TypeScript; measuring the taskbar (couples windows to it).

## R5 — Windows that stick out must not make the page scroll

- **Decision**: `overflow: clip` on the desktop element.
- **Rationale**: `main` has `overflow: hidden`, but it is not the containing block of the desktop,
  so it does not clip it. _Tested_: without clipping, a window past the right edge made the page
  1760 px wide in a 414 px view; with `clip` it stayed 414. `hidden` would still allow scrolling
  when a field outside the view gets focus; `clip` does not.
- **Alternatives considered**: `overflow: hidden` (see above); `position: relative` on `main`
  (changes the page layout and still scrolls on focus).

## R6 — `react-rnd` in component tests

- **Decision**: Add `define: { "process.env.DRAGGABLE_DEBUG": "undefined" }` to `vitest.config.ts`.
- **Rationale**: `react-draggable` reads that variable while rendering. Next.js replaces it, but the
  Vitest browser does not, so every test that renders `Rnd` crashes with "process is not defined".
  _Tested_: the setting fixes it.
- **Alternatives considered**: mocking `react-rnd` (would test the mock).

## R7 — Ghosts as theme data

- **Decision**: `window.ghost: { kind: "translucent" | "outline"; className: string }` replaces
  `window.dragging`.
- **Rationale**: Every theme must choose, because the theme registry does not compile without it.
  Components branch on the kind only (constitution II).
- Outlines combine a dark and a light line, so they stay visible on every wallpaper and window.
  `mix-blend-mode: difference`, the closest match to the original effect, was rejected because it
  disappears on mid-grey.
- The debug theme gets a valid dotted cyan outline, which resolves #47.

## R8 — Where the position lives

- **Decision**: `position` on `WindowState`, changed by a `move` action. The position during a drag
  is local to the hook and is only stored when the drag ends.
- **Rationale**: Minimizing removes the window component, so it cannot remember anything itself.
  Keeping the live position local means a drag re-renders one window and not the desktop.
- A window reports its first position on mount, so a window that was never dragged also returns to
  the same place after the browser size changed.
- **Alternatives considered**: hiding minimized windows with CSS (keeps their content running and
  changes what the existing tests check).

## R9 — End-to-end tests

- **Decision**: A new `windowDragging.cy.ts` with a helper that sends `pointerdown`, `pointermove`
  and `pointerup`. Positions are checked with a tolerance of 1 px.
- **Rationale**: `desktop.cy.ts` is already long, and the drag tests share their own helper.
- The visible area is calculated in the test from the elements on the page, not with the
  application's own function. Otherwise a mistake in that function would also hide in the test.
