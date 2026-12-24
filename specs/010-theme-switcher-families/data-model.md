# Data model: Theme Switcher With Four Buttons

Nothing is stored in the database, and the `theme` cookie does not change.

## Kind (`ThemeGroup`, derived from the definitions)

| Field    | Type          | Rule                                                                       |
| -------- | ------------- | -------------------------------------------------------------------------- |
| `family` | `ThemeFamily` | `windows`, `macintosh`, `linux` or `other`, in this order. The values stay |
| `logo`   | path          | New. One file per kind in `public/icons/kinds/`, the same in every style   |
| `names`  | `ThemeName[]` | Exists. From old to new; every style is in exactly one kind                |

The names on the screen are in `content/en.ts`, under `apps.themeSwitcher.families`: "Windows", "Mac", "Linux", "Various".

Two styles of the same year keep the order of `themeNames`, as now.

## Style (`ThemeDefinition`), what changes

| Part                         | Change                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| `themeSwitcher.option`       | Becomes `themeSwitcher.kind`. States: hover, active, focus |
| `themeSwitcher.optionActive` | Becomes `themeSwitcher.kindOpen`. States: open, focus      |
| `glyphs.check`               | New. The mark of the chosen style in the menu              |

## Window (`AppDefinition`), what changes

| Field    | Type               | Rule                                                              |
| -------- | ------------------ | ----------------------------------------------------------------- |
| `height` | number \| `"auto"` | `"auto"`: as high as the content. Only the theme switcher uses it |

## Open menu (state in the theme switcher, not saved)

One value: `ThemeFamily | null`.

| From | What happens                                                         | To   | Focus            |
| ---- | -------------------------------------------------------------------- | ---- | ---------------- |
| none | Button of kind A pressed                                             | A    | Stays on button  |
| A    | Button of kind A pressed                                             | none | Stays on button  |
| A    | Button of kind B pressed                                             | B    | On button B      |
| A    | Style chosen (also changes the style and the cookie)                 | none | Back on button A |
| A    | Escape                                                               | none | Back on button A |
| A    | Press anywhere else, or the focus goes outside button A and its menu | none | On what was used |
| A    | The browser window changes size                                      | none | Not changed      |
| any  | Window minimized or closed, page loaded again                        | none | –                |
