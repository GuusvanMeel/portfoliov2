# Contract: Start Menu, Windows and Theme Icons

## `features/windows/`

```ts
// types.ts
type MenuApp = Exclude<AppType, "projects">;

// appDefinitions.tsx
const menuApps: readonly MenuApp[]; // theme-switcher, about, contact: the menu order

// windowPlacement.ts
type StartPlace = { from: "left"; share: number } | { from: "right"; distance: number };
function getStartPosition(place: StartPlace, width: number, area: WorkArea): Position;
```

- `getStartPosition` gets the drawn width, not the width from the definition.
- `openWindow(appType)` never leaves two windows of the same menu app. See the
  [rules of `open`](../data-model.md#windowaction-open-changed).
- `windowReducer.ts` exports the ids of both startup windows.

## `features/desktop/useStartMenu.ts`

```ts
function useStartMenu(): {
  open: boolean;
  areaRef: RefObject<HTMLDivElement | null>; // button and menu; a press outside closes the menu
  buttonRef: RefObject<HTMLButtonElement | null>;
  toggle: () => void;
  close: () => void; // focus is not moved
  closeAndReturn: () => void; // focus goes to the GuusOS button
};
```

- Escape calls `closeAndReturn`, only while the menu is open. With a closed menu, Escape does nothing.
- A press outside calls `close`, so the focus stays with what was pressed.

## `components/StartMenu`

| Prop        | Meaning                                           |
| ----------- | ------------------------------------------------- |
| `onOpenApp` | `(app: MenuApp) => void`, called once per choice  |

- The GuusOS button comes before the menu in the page, so Tab goes from the button to the first item.
  The menu is still drawn above the button.
- Items are real buttons; Admin login stays a link to `/admin`.
- `Taskbar` passes `onOpenApp` on and no longer knows how the menu works.

## `components/ThemeIcon`

```ts
type ThemeIconProps = { name: ThemeIconName };
```

- Shows the picture of the current theme with an empty `alt`, because a text is always next to it.
- Shows the file as it is, without the image optimizer (research R5).
- Always 32 × 32 px: in the menu, the taskbar entries and the GuusOS button.

## Theme icon files

| Name             | File in `public/icons/<theme>/` |
| ---------------- | ------------------------------- |
| `start-button`   | `TaskbarLogo.png`               |
| `theme-switcher` | `ThemeSwitcher.png`             |
| `about`          | `About.png`                     |
| `contact`        | `Contact.png`                   |
| `admin-login`    | `Login.png`                     |

Folders: `Win98`, `WinXP`, `classicMac`. Every file is a real PNG with a transparent background, at
least 32 × 32 pixels and at most 30 KB, and differs from the others in its theme. In themes with sharp
pixels (Win98 and classicMac) it is exactly 32 × 32. Sources: [research R4](../research.md#r4--icon-sources).

## Page markers for tests

| Selector                                      | Meaning                                            |
| --------------------------------------------- | -------------------------------------------------- |
| `[data-cy="start-button"]`, `[data-cy="start-menu"]` | Unchanged                                   |
| `[data-cy="start-menu-item"][data-app="…"]`   | A menu app; the value is its `AppType`             |
| `[data-cy="start-menu-item"][data-app="admin-login"]` | The Admin login link                       |
| `[data-cy="theme-icon"][data-icon="…"]`       | A theme icon; the value is its `ThemeIconName`     |
| `[data-cy="desktop-icon"]`                    | Now project icons only                             |
| `[data-cy="theme-option"]`                    | Now only inside the theme switcher window          |
