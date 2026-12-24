# Implementation Plan: Window Dragging

**Branch**: `004-window-dragging` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/004-window-dragging/spec.md`

## Summary

Windows can be dragged partly off screen while at least half of their area and a usable part of
their title bar stay visible. A pure function calculates the nearest allowed position; a hook
follows the pointer and applies it on every move. `react-rnd` stays as the window container, but
its own dragging is turned off, because it can only limit windows to a rectangle and cannot leave
the window in place under an outline ghost (issue #23). Each theme chooses an outline or a
translucent ghost as data. Positions move into the window manager, so a minimized window returns
to its place.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 22
**Primary Dependencies**: Next.js 16, React 19, `react-rnd` 10.5 (container only), browser Pointer Events — no new dependencies
**Storage**: In memory only (window manager state); positions are not kept after a reload
**Testing**: Vitest browser project (limit calculation, reducer, drag component), Cypress E2E (desktop flows), Lighthouse CI
**Target Platform**: Current desktop and touch browsers; Vercel (production), GitHub Actions (CI)
**Project Type**: Web application (single Next.js project)
**Performance Goals**: Dragging follows the pointer without visible delay; only the dragged window re-renders during a drag; no Lighthouse regression
**Constraints**: No page scrolling when a window sticks out; no component branches on a theme name; push once
**Scale/Scope**: 1 new module, 1 new hook, 2 new CSS modules, about 14 changed source files, 4 themes, about 14 new E2E tests

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle                    | Status | Notes                                                                                                                                                              |
| ---------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. OS metaphor               | Pass   | Outline dragging is how Win98 and classic Mac behaved; app content is untouched                                                                                    |
| II. Themes are data          | Pass   | `window.ghost` replaces `window.dragging`; components branch on the ghost kind, never on a theme name                                                              |
| III. Styling responsibility  | Pass   | Ghost looks are Tailwind classes in themes; layout is in CSS modules; only runtime position, size and z-index are inline                                           |
| IV. Logic separate from view | Pass   | Calculation and pointer handling live in `features/windows/`; `DraggableWindow` renders                                                                            |
| V. Server-first data         | N/A    | No data access                                                                                                                                                     |
| VI. Hydration-safe           | Pass   | `DraggableWindow` is still loaded in the browser only; no window size is read during server rendering                                                              |
| VII. English                 | Pass   | No new visible text                                                                                                                                                |
| VIII. Accessibility/SEO      | Pass   | Buttons stay real buttons with unchanged keyboard behaviour; the outline is `aria-hidden`; Lighthouse checked                                                      |
| IX. Testing                  | Pass   | Vitest and Cypress in the same spec; each E2E test sabotaged and logged in `verification.md`                                                                       |
| X. Conventions               | Pass   | `useWindowDrag.ts`, `windowPlacement.ts`, `@/` imports                                                                                                             |
| XI. Keep it simple           | Pass   | No new dependency. The constitution names `react-rnd` for drag behaviour "until a spec decides otherwise"; this spec decides that, and updates that line (PATCH) |

**Post-design re-check**: Pass, no violations; Complexity Tracking not needed.

## Design Overview

1. **Work area** — `Desktop` renders windows inside a layer that covers the desktop without the
   taskbar. Its size is the work area, so nothing needs to know the taskbar's height. The layer lets
   clicks through to the icons, and creates no stacking context, so windows still sit between the
   icons and the taskbar. The desktop clips its overflow (research R5).
2. **Limits** — `clampWindowPosition` in `windowPlacement.ts` turns any wanted position into an
   allowed one ([contract](./contracts/window-dragging.md)). It is used when a window opens or is
   restored, during a drag and after the browser size changes.
3. **Dragging** — `useWindowDrag` listens on the window frame for the press and on the browser window
   for movement and the end of the drag. The wanted position is always calculated from the start of
   the drag, so overshooting a limit and coming back works as specified.
4. **Ghost** — with a translucent ghost the window follows the drag position and gets the theme's
   classes. With an outline ghost the window keeps its position and a separate empty box follows.
5. **Position** — the window manager stores each window's position through a new `move` action,
   sent when a window mounts, when a drag ends, and when a smaller browser forces a move.

## Project Structure

### Documentation (this feature)

```text
specs/004-window-dragging/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/window-dragging.md
├── checklists/requirements.md
├── tasks.md             # /speckit-tasks
└── verification.md      # during implementation
```

### Source Code (repository root)

```text
features/windows/
├── windowPlacement.ts             # new: start position, limits, measuring
├── windowPlacement.test.ts        # new
├── useWindowDrag.ts               # new: pointer handling and ghost position
├── types.ts                       # changed: Position, WindowState.position, "move" action
├── windowReducer.ts               # changed: "move"
├── windowReducer.test.ts          # changed
├── useWindowManager.ts            # changed: moveWindow
└── useWindowManager.test.tsx      # changed
features/theme/
├── types.ts                       # changed: window.ghost replaces window.dragging
└── themes/{win98,winXp,classicMac,debug}.ts   # changed: one ghost each (debug fixes #47)
components/
├── Desktop/Desktop.tsx            # changed: window layer, clipping, position and onMove
├── Desktop/Desktop.module.css     # new: window layer
├── DraggableWindow/DraggableWindow.tsx         # changed: controlled position, ghost
├── DraggableWindow/DraggableWindow.module.css  # new: window and outline layout
├── DraggableWindow/DraggableWindow.test.tsx    # new: drag, ghost, interruption, touch
├── WindowFrame/WindowFrame.module.css          # changed: touch-action on the title bar
└── Taskbar/Taskbar.module.css     # changed: height from the shared variable
app/globals.css                    # changed: --taskbar-height
vitest.config.ts                   # changed: define for react-draggable (research R6)
cypress/e2e/windowDragging.cy.ts   # new
cypress/e2e/desktop.cy.ts          # changed: imports the shared selectors
cypress/support/windows.ts         # new: shared window selectors and drag helpers
.specify/memory/constitution.md    # changed: windowing line (PATCH)
docs/backlog.md                    # updated at the end; issues #23 and #47
README.md                          # changed: dragging in the test table
```

**Structure Decision**: Single Next.js project, following the existing `features/` and
`components/` layout. The existing `desktop.cy.ts` tests keep their steps and checks and must keep passing; only the shared selectors move out.

## Risks

| Risk                                                                        | Handling                                                                                                                 |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Windows are drawn smaller or larger than their definition (`minWidth` 280)  | Measure the real element instead of using the defined size                                                               |
| Tabbing to a field that is off screen could scroll the desktop              | Clipping with `overflow: clip` cannot be scrolled; checked in T020                                                        |
| Test-made pointer events skip real browser behaviour                        | One component test sends real touch input through the browser's debugging protocol, which the research test proved works |
| `react-rnd` without dragging looks unnecessary                              | Kept on purpose: resizing (#32) needs it, and the library choice belongs to #21                                          |
