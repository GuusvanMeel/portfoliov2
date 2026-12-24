# Data Model: Window Dragging

All state is in memory. There is no database or cookie change.

## Position

| Field | Type     | Notes                                              |
| ----- | -------- | -------------------------------------------------- |
| `x`   | `number` | Pixels from the left of the work area; may be < 0 |
| `y`   | `number` | Pixels from the top of the work area; never < 0    |

## WindowState (changed)

| Field      | Type                    | Notes                                                            |
| ---------- | ----------------------- | ---------------------------------------------------------------- |
| `position` | `Position \| undefined` | New. `undefined` until the window has been shown for the first time |

Other fields are unchanged.

### Life cycle of `position`

| Event                        | Result                                                                    |
| ---------------------------- | ------------------------------------------------------------------------- |
| Open                         | `undefined`; on mount the window reports its starting position, limited   |
| Drag ends for any reason     | Last allowed position of the ghost                                        |
| Browser size changes         | Limited again; only changed when the old position is no longer allowed. During a drag the ghost is limited again too |
| Minimize                     | Kept                                                                      |
| Restore                      | Reused, limited to the current work area                                  |
| Close                        | Removed with the window; opening again creates a new window               |

## WindowAction (changed)

New: `{ type: "move"; id: string; position: Position }`

- Changes only the position of that window. Focus, stacking order and minimized state stay the same.
- Returns the same state object when the position is equal or the window does not exist, so nothing
  re-renders.

## WindowGeometry (measured, never stored)

| Field            | Meaning                                                   |
| ---------------- | --------------------------------------------------------- |
| `width`          | Drawn width of the window                                 |
| `height`         | Drawn height of the window                                |
| `titleBarBottom` | Distance from the top of the window to the title bar's bottom |
| `grabLeft`       | Distance from the left of the window to the grab area's start |
| `grabRight`      | Distance from the left of the window to the first button      |

## WorkArea (measured, never stored)

`width` and `height` of the window layer: the desktop without the taskbar.

## Drag (local to the hook)

| State      | Leaves it when                                                              |
| ---------- | --------------------------------------------------------------------------- |
| `idle`     | Primary press in the grab area → `pressed`                                  |
| `pressed`  | First real movement → `dragging`; release or interruption → `idle`          |
| `dragging` | Release, cancel, browser loses focus, or a move without a button → `idle`   |

The ghost exists only in `dragging`. Leaving `dragging` stores the position; leaving `pressed` does not.

## WindowGhost (theme data)

| Field       | Type                         | Notes                                               |
| ----------- | ---------------------------- | --------------------------------------------------- |
| `kind`      | `"translucent" \| "outline"` | Win98, classicMac, debug: outline; WinXP: translucent |
| `className` | `string`                     | Tailwind classes for the window or the outline      |

Replaces `window.dragging` in `ThemeDefinition`.
