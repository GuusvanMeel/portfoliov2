# Contract: Project Window

## `features/windows/`

- `AppActions` gets `showVersion: (index: number) => void`, next to `showPicture`.
- `useWindowManager` gets `showVersion(id, index)`; see the [rules](../data-model.md#window-state-featureswindowstypests).

## `components/apps/ProjectApp/`

| Prop                                 | Meaning                                    |
| ------------------------------------ | ------------------------------------------ |
| `project`                            | the project with all its versions          |
| `versionIndex`, `pictureIndex`       | what is shown, decided by the window       |
| `onVersionChange`, `onPictureChange` | called with the index the visitor asks for |

- One version: only the content, as today. Two or more: the version row and below it the page with the content.
- Fills the height it gets. Knows nothing about windows.

## `components/ProjectVersion/` (new)

The content of one version: the three layouts and the layout without pictures, moved out of `ProjectApp`.

- Fills the height it gets. Only the description scrolls, in its own box (FR-005a). A box that scrolls can be reached
  with Tab and has a name, because Safari does not do that by itself. A box that does not scroll is no Tab stop.
- Block: the picture on the left; title, tags, time, link and description on the right.
- Picture areas keep the shapes and sizes of today.

## `components/VersionTabs/` (new)

| Prop       | Meaning                                              |
| ---------- | ---------------------------------------------------- |
| `label`    | name of the row, "Versions of {title}"               |
| `names`    | two or more, newest first                            |
| `chosen`   | index                                                |
| `onChoose` | called for a click, touch, Enter or Space            |
| `children` | the content of the chosen version, shown on the page |

- `tablist` > `tab`s, and one `tabpanel` named after the chosen tab.
- Left and Right move the focus and stop at the ends. They choose nothing.
- Tab enters at the chosen version and leaves with the next Tab.
- One line high. Names are never cut off or wrapped.
- Row arrows only when the names do not fit. The one without more on its side is disabled.
- The chosen version is brought into view when the row appears, after choosing, and when the row changes size.

## `hooks/useRowScroll.ts` (new)

```ts
/** `chosen` is the place of the chosen button; it is kept in view. */
function useRowScroll(chosen: number): {
  /** The full width. Decides whether the names fit. */
  barRef: RefObject<HTMLDivElement | null>;
  /** The part that scrolls. Narrower when the row arrows are there. */
  rowRef: RefObject<HTMLDivElement | null>;
  overflows: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  /** Brings the next button that is not completely visible on that side into view. */
  go: (direction: "back" | "forward") => void;
  /** Brings a button completely into view, without scrolling anything else. */
  reveal: (index: number) => void;
};
```

## Style parts

New group `versions` in `ThemeDefinition`, described in `docs/style-core.md`:

| Part                 | What it is                                                                            | States               |
| -------------------- | ------------------------------------------------------------------------------------- | -------------------- |
| `versions.row`       | The strip behind the tabs                                                             | –                    |
| `versions.tab`       | A tab of a version that is not chosen                                                 | hover, focus         |
| `versions.tabChosen` | The tab of the version that is shown. Replaces `versions.tab`. Not by colour alone    | chosen, focus        |
| `versions.page`      | The page below the tabs, with the content of the version                              | –                    |
| `versions.arrow`     | The two small buttons at the end of a row that is too narrow                          | hover, active, disabled |

| Metric                 | What it sets                                             |
| ---------------------- | -------------------------------------------------------- |
| `--version-tab-height` | Height of the row, at most 27 px                         |
| `--version-tab-padding` | Space inside a tab                                      |
| `--version-tab-gap`    | Space between tabs; negative when they overlap           |
| `--version-list-margin` | `0` puts the tabs on the left, `0 auto` in the middle   |
| `--version-page-padding` | Space inside the page, at most 8 px and 1 px of border |

The arrows use the existing glyphs `previous` and `next`. The two maximums are the sizes that were measured in
research R4. The block and mobile layouts have 56 px to spare in Windows 7.

## Texts (`content/en.ts`, `apps.project`)

`versionsOf: (title) => "Versions of {title}"`. The buttons have the name of their version.

## Page markers for tests

| Selector                                             | Meaning                                             |
| ---------------------------------------------------- | --------------------------------------------------- |
| `[data-cy="project"]`                                | the whole content, as today                         |
| `[data-cy="project"][data-layout="…"]`               | layout of the version that is shown                 |
| `[data-cy="version-row"]`                            | the row                                             |
| `[data-cy="version-tab"][aria-selected="true"]`      | the chosen version                                  |
| `[data-cy="version-back"]`, `[data-cy="version-forward"]` | the row arrows                                 |
| `[data-cy="description"]`                            | the box of the description, the only one that scrolls |
