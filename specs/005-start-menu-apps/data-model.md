# Data Model: Apps in the Start Menu

All state is in memory. There is no database or cookie change; the daily call only reads.

## AppType (unchanged) and MenuApp (new)

`AppType` stays `"theme-switcher" | "projects" | "about" | "contact"`.

`MenuApp = Exclude<AppType, "projects">`: the three apps of this spec. A project window is not an app
and may be opened more than once, as today.

`menuApps` lists them in menu order: `theme-switcher`, `about`, `contact`.

## AppDefinition (changed)

| Field           | Change  | Notes                                                                       |
| --------------- | ------- | --------------------------------------------------------------------------- |
| `icon`          | removed | App icons come from the theme. A project without an image keeps the `▣` sign |
| `desktopLabel`  | removed | Apps are no longer on the desktop                                           |
| `startPosition` | changed | Was `"default" \| "right"`, becomes a `StartPlace`                          |

`title`, `width`, `height` and `render` are unchanged.

## StartPlace (new)

One of:

- `{ from: "left"; share: number }`: the left side of the window is at this share of the browser width
- `{ from: "right"; distance: number }`: pixels between the right side of the window and the browser

| Window         | StartPlace                         | At 1280 px wide | At 1440 px wide |
| -------------- | ---------------------------------- | --------------- | --------------- |
| Theme switcher | left, share 0.2                    | 256–536         | 288–568         |
| About me       | right, distance 420 (40 + 360 + 20) | 580–860         | 740–1020        |
| Contact        | right, distance 40 (as today)      | 880–1240        | 1040–1400       |
| Project        | left, share 0.25 (as today)        | from 320        | from 360        |

All start 40 px from the top. The ranges use the **drawn** width: a window is at least 280 px wide,
also when its definition says less. The result is never left of the browser, and the limits of
spec 004 are applied afterwards.

## WindowManagerState (changed starting value)

| Window                   | `zIndex` | Active |
| ------------------------ | -------- | ------ |
| `theme-switcher-startup` | 1        | yes    |
| `Contact-startup`        | 0        | no     |

- `highestZIndex` is the number of the front window, so it starts at 1. Opening and focusing both use the
  next number. Before, a window opened right after a focus shared the number of that window.
- The theme switcher is first in the list, so it is also first in the taskbar and with the Tab key.
- The order from back to front follows from `zIndex`, not from the place in the list.

## WindowAction `open` (changed)

| Situation                                      | Result                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------- |
| Menu app, no window of that type               | New window in front, active (as today)                              |
| Menu app, window of that type open or minimized | Same as `focus` on that window: in front, restored, active, same position |
| Project                                        | Always a new window (as today)                                      |

The rule is in the reducer, so it also holds for two quick clicks and before a window is drawn.

## ThemeDefinition (changed)

`assets` is replaced by `icons`:

| Field            | Type                           | Notes                                             |
| ---------------- | ------------------------------ | ------------------------------------------------- |
| `icons.files`    | `Record<ThemeIconName, string>` | Path of each picture                              |
| `icons.className` | `string`                       | How the pictures are scaled, e.g. pixels stay sharp |

`ThemeIconName = MenuApp | "start-button" | "admin-login"`: five names. The type makes a theme with
a missing icon fail the type check.

## ThemeName (changed)

`"Win98" | "WinXP" | "classicMac"`. `debug` is no longer valid, so a saved `debug` is treated like any
other unknown value and becomes WinXP.

## Start menu (local to its hook)

| State  | Leaves it when                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------- |
| closed | GuusOS button → open                                                                               |
| open   | App chosen or Escape → closed, focus on the GuusOS button; press outside, GuusOS button or Admin login → closed, focus not moved |

## Database target (daily call)

| Field     | Notes                                   |
| --------- | --------------------------------------- |
| `name`    | `live` or `test`; shown in the output   |
| `url`     | From a secret; never shown              |
| `anonKey` | From a secret; never shown              |

Result per target: `ok`, or `failed` with a fixed reason: `missing settings`, `HTTP <status>` or
`no answer`.
