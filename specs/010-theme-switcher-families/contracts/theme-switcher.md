# Contract: theme switcher

What the parts promise each other, and what tests may rely on. A kind is a `ThemeFamily` in the code, and a `ThemeGroup` is
a kind with its logo and styles.

## In the page

| Element      | Attributes                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| Window layer | `data-window-layer`, on the element around all windows in `Desktop.tsx`. The space for a menu |
| Kind button  | `button`, `data-cy="theme-kind"`, `data-kind="<family>"`, `aria-expanded`. Its name is its text           |
| Logo of kind | `img` with an empty `alt`, `data-cy="kind-logo"`                                                          |
| Menu         | `data-cy="theme-menu"`, `popover="manual"`, `role="group"` named after the kind. Only while open          |
| Style        | `button`, `data-cy="theme-option"`, `data-theme-option="<name>"`, `aria-pressed`. Exists already          |
| In a style   | `data-glyph="check"` (only the chosen one), `data-cy="theme-logo"`, `data-cy="theme-name"`, the year last |

The menu follows its button in the document, inside the window of the theme switcher. It looks for the nearest
`data-window-layer` around it, so a component test has to put the theme switcher in an element with that attribute.

## `hooks/useMenu.ts`

```ts
function useMenu(options: { open: boolean; onOpenChange: (open: boolean) => void }): {
  /** Around the button and its menu. A press or focus inside it does not close the menu. */
  areaRef: RefObject<HTMLDivElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  /** For the same element as `areaRef`. */
  onBlur: (event: FocusEvent) => void;
  toggle: () => void;
  close: () => void;
  /** Closes the menu and puts the focus on the button. */
  closeAndReturn: () => void;
};
```

It calls `onOpenChange(false)` only while `open` is true.

## `features/theme/placeMenu.ts`

```ts
type Box = { left: number; top: number; right: number; bottom: number };

function placeMenu(
  button: Box,
  menu: { width: number; height: number },
  area: Box,
): { left: number; top: number; maxHeight: number };
```

For every input with a button inside the area:

- The menu is inside the area: `left`, `top`, `left + width` and `top + min(height, maxHeight)`. A menu wider than the
  area starts at the left side of the area.
- It does not cover the button, and touches its bottom or its top. On the screen there may be up to 4 px between them: the
  margin that the panel of some styles has.
- `maxHeight` is never larger than the room on the chosen side.

The part of a button outside the area is ignored, for a window that is partly off the screen.

## `AppDefinition.height`

`"auto"` gives a window as high as its content. Dragging, the limits at the edges and the outline while dragging use the
measured size.
