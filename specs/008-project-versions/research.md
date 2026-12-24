# Research: Project Versions

The code was read on `Development` (5d365db). "Measured" means tried on 2026-12-24 in Chromium, on the development
server with the test database, at 1280 × 720.

## R1 — Where versions are stored

- **Decision**: the newest version stays in the columns that hold the project content today. Two columns are added
  to `projects`: `version_name` (the name of the newest version) and `older_versions` (a JSON list of complete older
  versions, newest first).
- **Rationale**:
  - Nothing is stored twice, so nothing can differ. The old version of the site reads and writes the newest version
    without knowing it. After going back to it, its edits are in the newest version at once.
  - Existing projects have one version without a name as soon as the columns exist. No row is changed.
  - A project is still saved in one statement, so a save is complete or not done at all (FR-021).
  - The access rules of a project also cover its versions (FR-030).
- **Alternatives considered**:
  - One column `versions` with all versions, and copies of the newest in the old columns. This was the idea in the
    spec. It needs a repair step and a check after going back.
  - A table `project_versions`. It needs its own access rules, a position to keep in order, and a database function
    to save everything at once. Useful only when versions are searched or shared.
- **Price**: the mapper puts two shapes together. It is one place, `features/projects/mappers.ts`.

## R2 — The chosen version

- **Decision**: `versionIndex` next to `pictureIndex` in the window state, with an action `show-version` that also
  sets the picture to the first. Choosing the version that is already chosen returns the same state.
- `ProjectApp` gives the content of a version `key={versionIndex}`. React then makes it new for every choice, so
  the description starts at the top, a GIF starts as the first time, and nothing of a former version stays.
- Only the content of the chosen version is on the page, so no other pictures are loaded (FR-012).
- **Alternatives considered**: state inside `ProjectApp`. Lost when a window is minimized, because minimized windows
  are not drawn.

## R3 — Which control the originals had

| Style      | Control | Source                                                                                                                                                              |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows 98 | Tabs    | [98.css](https://github.com/jdan/98.css): grey tabs with 3 px round corners and the bevel of a button; the chosen one is 2 px higher and wider and joins the page     |
| Windows XP | Tabs    | [XP.css](https://github.com/botoxparty/XP.css), `themes/XP/_tabs.scss`: white to `#ecebe5`, border `#91a7b4`; chosen `#fcfcfe` with an orange top `#e68b2c` / `#ffc73c` |
| Windows 7  | Tabs    | [7.css](https://github.com/khang-nd/7.css), `gui/_tabs.scss`: square tabs that look like its buttons; the chosen one is white, 2 px higher and joins the white page    |
| Mac OS 8   | Tabs    | [Mac OS 8 Human Interface Guidelines, Tab Controls](https://dev.os9.ca/techpubs/mac/HIGOS8Guide/thig-29.html): slanted folder tabs on the left, about 21 px high; the chosen one is light like the page, the others are darker |
| Mac OS X   | Tabs    | Matched by eye: gel tabs in the middle of the top edge, the chosen one blue. Apple's Aqua guidelines could not be opened, and a second search while building found no source with measures or colours for 10.2                |

- **Decision**: tabs in all five. A page below the tabs is part of the look, because every original joins the chosen
  tab to it.
- The originals disagree about too many tabs, and Mac OS 8 only says that there is one row. The arrows at the end of
  the row are the small arrow buttons of Windows. The Mac styles have them too, drawn as their own buttons, and
  the reference sheets name this as a difference on purpose.

## R4 — Room in the project window

Measured for the layouts of the seed, in every style. "Needs" is the height of the content today.

| Style      | Room | Landscape needs | Block needs | Mobile needs |
| ---------- | ---- | --------------- | ----------- | ------------ |
| Windows 98 | 583  | 340             | **588**     | 462          |
| Windows XP | 572  | 337             | **594**     | 462          |
| Windows 7  | 563  | 333             | **603**     | 462          |
| Mac OS 8   | 573  | 333             | **600**     | 462          |
| Mac OS X   | 577  | 340             | **600**     | 462          |

- The block layout already scrolls today, in every style and without a version row. With 12 tags and a long
  description it needs up to 655 px, and landscape in Windows 7 needs 575 px.
- **Measured** with a prototype: a version row of 27 px, a page with a border of 1 px and 8 px of space, 12 tags and a
  description of 3,800 letters. Nothing scrolls except the description, in all 20 combinations of style and layout,
  when
  - the tags, time and link of the block layout stand next to the picture instead of below it, and
  - the description takes the height that is left, instead of at most 240 to 320 px.
- The pictures keep their size. The description is at least 204 px high (Windows 7, landscape). Under the picture of
  the block and mobile layouts at least 56 px stays free.
- **Decision**: do this for every project window, with or without a version row. The window stays 818 × 628.
- **Alternatives considered**: a wider or higher window. Not needed, and a higher one does not fit on 720 px.

## R5 — Keyboard and screen readers in the version row

- **Decision**: the roles `tablist`, `tab` and `tabpanel`, with choosing by Enter or Space (WAI-ARIA: "manual
  activation"). Real `<button>` elements, so Enter, Space and touch work by themselves.
- Only one button can be reached with Tab. While the focus is in the row, that is the button with the focus. When
  the focus leaves, it is the chosen one again. If it were always the chosen one, Tab could stop in the row twice.
- The left and right arrow keys stop at the ends. The row is not a circle, as its arrows also show.
- The row arrows are buttons with `tabIndex={-1}` and `aria-hidden`, because the arrow keys do the same and more.
- `aria-selected` says which version is chosen. No live message is needed: the focus stays on the button that
  changed.

## R6 — A row that does not fit

- **Decision**: the row scrolls sideways without a visible scrollbar. That gives swiping on a touch screen for
  free. A hook, `hooks/useRowScroll.ts`, says whether there is more on each side, moves to the next hidden button, and
  brings a button into view.
- It sets `scrollLeft` of the row itself. `scrollIntoView` and a normal `focus()` can also scroll the desktop, which
  spec 004 had to prevent; so the focus is set with `preventScroll`.
- A `ResizeObserver` on the row notices another style and a font that loads late.
- Room for the row arrows is only taken when they are there. The row then becomes narrower, so whether they are
  needed is decided with the full width. Otherwise they could switch on and off endlessly.
- Tabs in the middle (Mac OS X) use `margin: 0 auto` on the inner list, not `justify-content: center`. The latter
  makes the first tabs unreachable when the row is too narrow.

## R7 — The project form

- **Decision**: the draft becomes `{ title, isVisible, versions }`, and every version has a key, like pictures have
  today. The key of the open version is separate state and is not part of what counts as a change.
- All changes of the list are pure functions in `features/projects/projectDraft.ts`. `useProjectForm` only holds the
  state and saves.
- Only the open version is on the page. The others live in the draft, so nothing typed can get lost.
- The order when saving: the title (by the browser, as today), then names and picture addresses of all versions,
  then the question about empty versions, then the server.
- The form opens the topmost version with a mistake with `flushSync` and then puts the cursor in the field, as the
  picture list already does.
- **Alternatives considered**: a form per version with its own save button. The spec asks for one.

## R8 — Rules for names

- **Decision**: `features/projects/versionNames.ts`, used by the form for messages and by the server for refusing.
  Names are compared after removing spaces at the ends, in small letters. The length is counted after that too.
- The name field has no `maxLength`: it would cut off a pasted name without a word. A name that is too long gets a
  message.

## R9 — Test data

- **Decision**: two visible projects are added to the seed: one with three versions (block with pictures, without
  pictures, mobile with a picture), and one with ten versions with names of 30 characters. The hidden project gets a
  second version.
- **Rationale**: the desktop is made on the server, so a test cannot fake a project by changing an answer.
- To check while building: seven rows of icons fit at 720 px, and there will be six. No icon may end up under a
  window that opens at the start.
