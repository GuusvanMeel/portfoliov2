# Contract: Window Dragging

## `features/windows/windowPlacement.ts`

```ts
type WindowGeometry = {
  width: number;
  height: number;
  titleBarBottom: number;
  grabLeft: number;
  grabRight: number;
};
type WorkArea = { width: number; height: number };

const minVisibleShare = 0.5;
const minVisibleGrabWidth = 24;

function getStartPosition(start: "default" | "right", width: number, area: WorkArea): Position;
function clampWindowPosition(wanted: Position, window: WindowGeometry, area: WorkArea): Position;
function measureWindow(element: HTMLElement): WindowGeometry;
```

### Rules of `clampWindowPosition`

With `w`, `h` the window size and `W`, `H` the work area size:

1. `half = 0.5 × min(w, W)`
2. `x` is limited to
   `max(half − w, 24 − grabRight)` … `min(W − half, W − grabLeft − 24)`
3. `visibleWidth = min(x + w, W) − max(x, 0)`
4. `neededHeight = half × min(h, H) / visibleWidth`
5. `y` is limited to `0` … `min(H − neededHeight, H − titleBarBottom)`

Guarantees:

- The result meets FR-005, FR-006 and FR-007.
- An allowed position is returned unchanged; applying the function twice changes nothing.
- A small change of the wanted position never makes the window jump.
- If a range is empty (a work area smaller than the title bar), its lower bound wins, so the title
  bar stays at the top.

`getStartPosition` keeps today's starting positions: a quarter of the width, or 40 px from the right,
and 40 px from the top. Callers always limit the result.

## `features/windows/useWindowDrag.ts`

```ts
function useWindowDrag(options: {
  position: Position;
  onDragEnd: (position: Position) => void;
}): {
  dragPosition: Position | null; // null when not dragging
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
};
```

- Starts only for the primary pointer and left button, inside `.window-title-bar` and outside a
  `button`.
- `dragPosition` is always an allowed position. The window and its layer are measured again on every
  move, on a browser `resize` during the drag and when the drag ends, and the last wanted position is
  limited with those sizes.
- `onDragEnd` is called exactly once per drag, and never for a press without movement.
- All listeners on the browser window are removed when the drag ends or the window unmounts.

## `DraggableWindow` props

| Prop            | Change    | Meaning                                        |
| --------------- | --------- | ---------------------------------------------- |
| `position`      | new       | Position from the window manager, or undefined |
| `onMove`        | new       | Reports a position that has to be stored       |
| other props     | unchanged |                                                |

## Page markers for tests

| Selector                                      | Meaning                                         |
| --------------------------------------------- | ----------------------------------------------- |
| `[data-cy="window-layer"]`                    | The work area                                   |
| `[data-cy="window-ghost"]`                    | The outline; exists only during an outline drag |
| `[data-cy="draggable-window"]`                | The container of a window                       |
| `[data-cy="draggable-window"][data-dragging]` | The window that is being dragged, in any theme  |

`.window-title-bar`, `data-cy="window"` and the button markers are unchanged.

## Stacking order, back to front

Desktop icons → windows (their own z-index) → outline ghost → taskbar.
