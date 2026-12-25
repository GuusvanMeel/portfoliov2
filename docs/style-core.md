# Style core

Everything a style of the desktop has to provide: every bar, button, field, symbol, icon and size. Read
this before you change a style or add one.

- The contract is `ThemeDefinition` in `features/theme/types.ts`. A style that misses a part does not
  compile.
- This document describes the same parts. `features/theme/styleCore.server.test.ts` fails when a part is
  only here or only in the contract, so **change both in the same commit**.
- The admin panel and the sign-in page do not imitate an operating system and are not part of this.

## Rules

1. A style is data. Components never check the name of a style. They may arrange things by a _value_ of
   the definition: `taskbar.edge`, `startMenu.bannerSide` and `window.ghost`.
2. Looks (colours, borders, shadows, fonts, text sizes) are Tailwind classes in the definition. Layout is
   in the CSS module of the component. A size that differs between styles is a metric.
3. A class cannot override something that a CSS module sets. Need another size? Use or add a metric.
4. Never give one part two classes for the same property (`text-black text-white`): which one wins does not
   depend on their order. Leave the property out of a shared constant instead.
5. Write class names in full. Tailwind reads the source text, so `` `bg-[${color}]` `` gives no style. A
   constant that holds complete class names is fine.
6. Text has a contrast of at least 4.5:1 with everything behind it, also in an inactive window. When an
   original colour is too hard to read, readable wins. One exception: the icon names of Windows XP only have
   a shadow, as in the original.
7. Everything you can click shows that it has the keyboard focus (`focus-visible:`). Without a class of
   your own the browser draws its default outline.
8. Only use material that was drawn for this project or whose licence allows it, and add it to the credits
   in `README.md`. Exceptions for now: the start logos of Windows 98, Windows XP and Mac OS 8, the
   wallpaper of Windows XP, and the table, pictures, sounds and icon of Pinball.
9. Windows and what is in them have the sizes of the original. The bar does not: it is at least 36 px high,
   because the original bars are too small on a present screen. Systems with pixels that were not square, or that
   ran on a television, are drawn at twice their size.
10. The desktop always keeps 40 px free at the top and at the bottom, also on the side without a bar. Icons and
    windows stay in the same place when the style changes. A bar is therefore never higher than 40 px.

## Parts

The parts hold Tailwind classes unless the description says otherwise. An empty text is allowed when the
original has nothing there; use `hidden` to leave a part out completely.

### System

| Part            | What it is                                                                                | States |
| --------------- | ----------------------------------------------------------------------------------------- | ------ |
| `system.name`   | Not a class: the full name, as visitors see it in the theme switcher and the tray         | –      |
| `system.family` | Not a class: the button in the theme switcher: `windows`, `macintosh`, `linux` or `other` | –      |
| `system.year`   | Not a class: the year in which this version came out. The menus are ordered by it         | –      |

### Desktop

| Part                        | What it is                                                                                                                 | States   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------- |
| `desktop.background`        | The wallpaper: a colour, a pattern or a picture from `public/wallpapers/`                                                  | –        |
| `desktop.text`              | The system letter: font, size and colour of everything that sets nothing itself                                            | –        |
| `desktop.iconImageSelected` | Around the picture of the chosen desktop icon, usually a filter that tints it                                              | selected |
| `desktop.iconLabel`         | The name under a desktop icon. It lies on the wallpaper, so give it a background, solid or see-through. A test measures it | normal   |
| `desktop.iconLabelSelected` | The name under the chosen icon. Replaces `desktop.iconLabel`                                                               | selected |

### Window

| Part                      | What it is                                                                                                                           | States   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `window.frame`            | The outside of the window in front: border, bevel, corners, shadow                                                                   | active   |
| `window.frameInactive`    | The same for every other window. Replaces `window.frame`                                                                             | inactive |
| `window.titleBar`         | The title bar of the window in front                                                                                                 | active   |
| `window.titleBarInactive` | The title bar of every other window. Replaces `window.titleBar`                                                                      | inactive |
| `window.titleIcon`        | The small program icon in the title bar. `hidden` when the system has none                                                           | –        |
| `window.title`            | The text in the title bar: font, weight, colour                                                                                      | active   |
| `window.titleInactive`    | The same for every other window. Replaces `window.title`                                                                             | inactive |
| `window.content`          | The area with the app. Also decides the colour behind the texts of the app                                                           | –        |
| `window.ghost`            | What moves while dragging. `kind`: `outline` (an empty box, before 2000) or `translucent` (the window itself). `className`: its look | dragging |

### Controls

| Part                            | What it is                                                                                       | States                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------ |
| `controls.button`               | A normal button, such as the picture controls                                                    | hover, active, focus, disabled |
| `controls.defaultButton`        | The button that Enter presses (Send). Most systems give it an extra edge                         | hover, active, focus, disabled |
| `controls.windowButton`         | The minimize button in a title bar                                                               | hover, active, focus           |
| `controls.maximizeButton`       | The maximize button. Windows have a fixed size, so draw it as not available, or `hidden`         | only disabled                  |
| `controls.closeButton`          | The close button in a title bar. `order-first` puts it on the left                               | hover, active, focus           |
| `controls.windowButtonInactive` | Added to the title bar buttons of every window that is not in front                              | inactive                       |
| `controls.textField`            | An input or a text area                                                                          | focus                          |
| `controls.status`               | A message that something worked                                                                  | –                              |
| `controls.statusError`          | A message that something failed                                                                  | –                              |
| `controls.scrollbar`            | Added to every area that scrolls: `::-webkit-scrollbar` parts, and `scrollbar-color` for Firefox | –                              |

### Bar

The taskbar, or the menu bar when it is at the top. It holds the start button, an entry for every open
window and the tray.

| Part                         | What it is                                                                             | States               |
| ---------------------------- | -------------------------------------------------------------------------------------- | -------------------- |
| `taskbar.edge`               | Not a class: `bottom` or `top`. The space on the other side stays free                 | –                    |
| `taskbar.bar`                | The bar itself. Its text colour is used by everything on it                            | –                    |
| `taskbar.startButton`        | The button that opens the start menu                                                   | hover, focus, closed |
| `taskbar.startButtonOpen`    | The same button while the menu is open. Replaces `taskbar.startButton`                 | open                 |
| `taskbar.startLabel`         | The text on the start button                                                           | –                    |
| `taskbar.separator`          | An empty element between the start button and the windows. Give it a size, or `hidden` | –                    |
| `taskbar.windowButton`       | The entry of an open or minimized window                                               | hover                |
| `taskbar.windowButtonActive` | The entry of the window in front. Replaces `taskbar.windowButton`                      | active               |
| `taskbar.windowCloseButton`  | The small close button in an entry. No original has it; keep it quiet                  | hover, focus         |
| `taskbar.tray`               | The area at the end of the bar with the name of the style                              | –                    |

### Start menu

| Part                   | What it is                                                                                  | States       |
| ---------------------- | ------------------------------------------------------------------------------------------- | ------------ |
| `startMenu.panel`      | The outside of the menu                                                                     | –            |
| `startMenu.bannerSide` | Not a class: the banner is on the `left` with its text turned, on `top`, or there is `none` | –            |
| `startMenu.banner`     | The banner with the name of the site. A decoration: screen readers skip it                  | –            |
| `startMenu.list`       | The part of the menu with the items                                                         | –            |
| `startMenu.item`       | An item: icon and text. Hover and focus look the same in the originals                      | hover, focus |
| `startMenu.separator`  | An empty element before the last item. Give it a height                                     | –            |

### Theme switcher

Four buttons, one for every kind of system (`system.family`), with a logo above its name. The logos are the same in
every style and are in `features/theme/themeFamilies.ts`. A button opens a menu with the styles of that kind. The menu
looks like the start menu: `startMenu.panel` and `startMenu.list` without the banner, and `startMenu.item` for every
line, with the start logo, the full name and the year of the style. A new style appears by itself.

An open button differs from the others by more than colour: in form, such as a thicker edge, a bevel turned in or
bold letters, or by at least 3:1 in lightness. Do not make it wider or higher.

| Part                     | What it is                                                   | States               |
| ------------------------ | ------------------------------------------------------------ | -------------------- |
| `themeSwitcher.kind`     | A button                                                     | hover, active, focus |
| `themeSwitcher.kindOpen` | The button whose menu is open. Replaces `themeSwitcher.kind` | open, focus          |

### Project window

| Part                  | What it is                                                                                | States               |
| --------------------- | ----------------------------------------------------------------------------------------- | -------------------- |
| `project.title`       | The name of the project                                                                   | –                    |
| `project.label`       | A small heading: Tech used, Time spent, Description                                       | –                    |
| `project.image`       | The area behind the pictures. Small pictures do not fill it                               | –                    |
| `project.pictureBar`  | The bar with the picture controls. A test measures the contrast of its text               | –                    |
| `project.tag`         | One technique in the list                                                                 | –                    |
| `project.link`        | The link to the source, drawn as a button                                                 | hover, active, focus |
| `project.description` | The box with the description. It may use a larger letter than the system, like a document | –                    |
| `project.duration`    | The time that was spent                                                                   | –                    |

### Versions of a project

A row of tabs at the top of a project window, only for a project with two or more versions, and the page they
belong to. Give `tab` and `tabChosen` the same width: no bold, and no other padding or border at the sides.
Otherwise the tabs move when one is chosen. A tab lies over the top line of the page; the chosen one covers that
line, and the others leave it free with a clear border at the bottom.

| Part                 | What it is                                                                         | States                  |
| -------------------- | ---------------------------------------------------------------------------------- | ----------------------- |
| `versions.row`       | The strip behind the tabs                                                          | –                       |
| `versions.tab`       | The tab of a version that is not chosen                                            | hover, focus            |
| `versions.tabChosen` | The tab of the version that is shown. Not by colour alone. Replaces `versions.tab` | chosen, focus           |
| `versions.page`      | The page below the tabs, with the version                                          | –                       |
| `versions.arrow`     | The two small buttons at the end of the row. Only when the names do not fit        | hover, active, disabled |

### Glyphs

The symbols on buttons. Not classes: draw them with `pixelGlyph("##..", "..##")` (one text per row, `#` is a
pixel) or give a `path`. They get the colour of the text around them, so a hover or disabled colour works
by itself. A symbol is put in the middle of its button; empty rows or space in the drawing move it. Give
pixel art an even size in an even button and an odd size in an odd one; otherwise it falls between two pixels.

| Part                  | Where                                     |
| --------------------- | ----------------------------------------- |
| `glyphs.minimize`     | Title bar                                 |
| `glyphs.maximize`     | Title bar                                 |
| `glyphs.close`        | Title bar. May be empty, as in Mac OS 8   |
| `glyphs.taskbarClose` | Close button of a window entry in the bar |
| `glyphs.previous`     | Picture controls, and the row of versions |
| `glyphs.next`         | Picture controls, and the row of versions |
| `glyphs.play`         | Picture controls, play a GIF              |
| `glyphs.stop`         | Picture controls, stop a GIF              |
| `glyphs.check`        | Menu of the theme switcher, chosen style  |

### Icons

PNG files in `public/icons/<style>/`. Each is at least 32 × 32 and at most 30 KB, has a transparent
background, and is different from the others. Files that are drawn with sharp pixels
(`[image-rendering:pixelated]`) are exactly 32 × 32. A test checks this.

| Part                         | File                | Where                                                              |
| ---------------------------- | ------------------- | ------------------------------------------------------------------ |
| `icons.files.start-button`   | `TaskbarLogo.png`   | Start button, and the line of the style in the theme switcher      |
| `icons.files.theme-switcher` | `ThemeSwitcher.png` | Menu, title bar and window entry of the theme switcher             |
| `icons.files.about`          | `About.png`         | Menu, title bar and window entry of About me                       |
| `icons.files.contact`        | `Contact.png`       | Menu, title bar and window entry of Contact                        |
| `icons.files.notepad`        | `Notepad.png`       | Desktop, title bar and window entry of Notepad                     |
| `icons.files.admin-login`    | `Login.png`         | Menu                                                               |
| `icons.files.project`        | `Project.png`       | A project without a picture: desktop, title bar and window entry   |
| `icons.className`            | –                   | How icons are drawn at full size; smaller ones are always smoothed |

### Sounds

MP3 files in `public/sounds/`. Each is at most 1.2 seconds and 20 KB, and about as loud as the others: ten of them play over
each other. Styles of systems that sounded the same can share a file. A test checks this.

| Part           | Where                                       |
| -------------- | ------------------------------------------- |
| `sounds.error` | Every error window of the DO NOT PRESS icon |

### Games

Space Cadet, Minesweeper and Snake need nothing from a style, and their icons in `public/icons/games/` are the same in every style.

Space Cadet fills its window up to the border, and its menu has the colours of the table: they are part of the game, not of a style, so
they are in the CSS module of `components/apps/PinballApp`. The small games are drawn with parts that a style already has. Changing
one of these parts therefore also changes them:

- `controls.button`: all buttons, and the closed squares of Minesweeper
- `themeSwitcher.kind` and `themeSwitcher.kindOpen`: the levels of Minesweeper
- `controls.textField`: the field of Snake; the snake has the colour of the text
- `window.content`: the box of a pause, the lists, and what covers Minesweeper during a pause
- `controls.scrollbar`: the lists

The games are as large as their field, and Space Cadet needs 555 px below the title bar. A thicker title bar or border can make it
too high at 1280 × 720: `cypress/e2e/games.cy.ts` checks all three games in every style.

### Metrics

Sizes as CSS values. They are CSS variables on the desktop, so every component can read them.

| Part                                | What it sets                                                            |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `metrics.--taskbar-height`          | Height of the bar, from 36 to 40 px                                     |
| `metrics.--taskbar-padding`         | Space inside the bar                                                    |
| `metrics.--taskbar-gap`             | Space between the parts of the bar                                      |
| `metrics.--taskbar-entry-height`    | Height of a window entry. At least 32 px, so it is easy to click        |
| `metrics.--taskbar-entry-width`     | Largest width of a window entry; with many windows they become narrower |
| `metrics.--taskbar-icon-size`       | Icon in a window entry                                                  |
| `metrics.--start-button-height`     | Height of the start button                                              |
| `metrics.--start-button-padding`    | Space inside the start button                                           |
| `metrics.--start-icon-size`         | Icon on the start button                                                |
| `metrics.--start-menu-width`        | Width of the menu                                                       |
| `metrics.--start-menu-padding`      | Space between the edge of the menu and its content                      |
| `metrics.--start-menu-item-padding` | Space inside a menu item                                                |
| `metrics.--start-menu-icon-size`    | Icon of a menu item. 32 px shows the icons at their real size           |
| `metrics.--window-padding`          | Thickness of the window frame                                           |
| `metrics.--window-content-margin`   | Space around the content area, for example under the title bar          |
| `metrics.--window-content-padding`  | Space inside the content area                                           |
| `metrics.--title-bar-height`        | Height of the title bar                                                 |
| `metrics.--title-bar-margin`        | Negative at the sides when the title bar covers the frame               |
| `metrics.--title-bar-padding`       | Space inside the title bar                                              |
| `metrics.--title-bar-gap`           | Space between the icon, the title and the buttons                       |
| `metrics.--title-margin`            | `0 auto 0 0` puts the title on the left, `0 auto` in the middle         |
| `metrics.--title-icon-size`         | Icon in the title bar                                                   |
| `metrics.--title-button-width`      | Width of the title bar buttons                                          |
| `metrics.--title-button-height`     | Height of the title bar buttons                                         |
| `metrics.--desktop-icon-size`       | Picture of a desktop icon                                               |
| `metrics.--button-height`           | Smallest height of a normal button                                      |
| `metrics.--button-min-width`        | Smallest width of a normal button                                       |
| `metrics.--field-height`            | Height of a text field with one line                                    |
| `metrics.--version-tab-height`      | Height of the row of tabs, at most 27 px                                |
| `metrics.--version-tab-padding`     | Space inside a tab                                                      |
| `metrics.--version-tab-gap`         | Space between two tabs                                                  |
| `metrics.--version-list-margin`     | `0` at the sides puts the tabs on the left, `auto` in the middle        |
| `metrics.--version-page-padding`    | Space inside the page, at most 8 px, with a border of at most 1 px      |

## Adding a style

1. Write a reference sheet at the end of this document: which version of the system, the features by which
   people recognise it, the measured sizes and colours, the sources, and what differs on purpose.
2. Add the name to `themeNames` in `features/theme/themeNames.ts`. The type check now lists what is missing.
3. Copy the definition in `features/theme/themes/` that looks most like the new one, and add it to
   `features/theme/themes/index.ts`. Go through the tables above from top to bottom.
4. Add the seven icons to `public/icons/<style>/`, an error sound to `public/sounds/` (or choose one that is there), the arrows to `public/scrollbars/<style>/` when the
   scrollbar has them, and a font to `app/globals.css` with its licence next to the file.
5. Look at it in the browser: two windows (active and inactive), the open menu, a project window with
   pictures, a long description, a selected icon, the Contact form, and everything with Tab.
6. Say in `originals` of `cypress/e2e/styles.cy.ts` where the original has its bar, close button, minimize button and title.
   Add the full name to `fullNames` and the year to `kinds` in `cypress/support/windows.ts`.
   All other tests go through every style by themselves: `npx vitest run features/theme` and
   `npx cypress run --spec cypress/e2e/styles.cy.ts`.

No component has to change. If one does, the contract misses something: add a part or a metric, describe it
here and fill it in for every style.

## Reference sheets

Sizes are the pixels of the original at 100%.

Different on purpose in every style: the arrow keys only move over the tabs of the versions, and Enter or Space
chooses. In Windows the arrow keys choose right away, which would load the pictures of every version passed.

### Windows 1.0

- **Version**: Windows 1.01 in the 16 colours of EGA.
- **Recognisable by**: a bright green `#55ff55` desktop, blue `#5555ff` title bars with the title on black, a
  yellow `#ffff55` menu, thin black lines without any depth, the system menu box on the left and the size box on
  the right, red scrollbars.
- **Letter**: Fixedsys 13 px bold, or another monospaced letter.
- **Versions of a project**: the system had no tabs. Boxes of thin black lines with the round corners of its
  buttons; yellow under the pointer.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the icon area at the bottom of its screen became the bar.
- **Different on purpose**: windows overlap, which the first version only allowed for messages; the size box
  minimizes; the system menu box closes with one click; the bar is 40 px, white behind the name of the style.

### Windows 3.1

- **Version**: Windows 3.1, standard colours.
- **Recognisable by**: a double window frame with a black line inside and outside, a dark blue `#000080` title
  bar with the title in the middle, the control menu box with a bar on the left, grey buttons with triangles on
  the right, buttons with round corners and a thick black default edge, scrollbars with arrows in boxes.
- **Letter**: MS Sans Serif 11 px bold, as the lookalike font in `public/fonts/ms-sans-serif/`.
- **Versions of a project**: the system itself had no tabs, but programs of its time did: grey with a black
  line and a bevel. The chosen one is 2 px higher and joins the page.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); sizes matched by eye.
- **Different on purpose**: Program Manager became a menu with a title bar; minimized windows are entries in a
  white bar instead of icons on the desktop; the control menu box closes with one click.

### Windows 95

- **Version**: Windows 95, standard colours.
- **Recognisable by**: everything of Windows 98 except: a title bar in one flat `#000080`, a grey banner in the
  Start menu, and icons in the older colours.
- **Letter**: MS Sans Serif 11 px, as in Windows 98.
- **Versions of a project**: the same as in Windows 98.
- **Sources**: the sheet of Windows 98; the definition starts from that one.
- **Different on purpose**: the same as in Windows 98.

### Windows 98

- **Version**: Windows 98, standard colours.
- **Recognisable by**: grey `#c0c0c0` with a double bevel (light from the top left); a title bar from
  `#000080` to `#1084d0`, grey when inactive; title buttons of 16 × 14 with pixel symbols; a teal `#008080`
  desktop; the Start menu with a vertical banner; a dotted scrollbar track; an entry in the taskbar that
  looks pressed in, with bold text; an outline while dragging.
- **Bevels**: raised `#ffffff`/`#dfdfdf` against `#0a0a0a`/`#808080`; a window has `#dfdfdf` outside and
  `#ffffff` inside; sunken is the other way around; a status field has one line.
- **Letter**: MS Sans Serif 11 px, as the lookalike font in `public/fonts/ms-sans-serif/`. It is only sharp
  at 11 px and 22 px; descriptions use Arial, like a document.
- **Versions of a project**: tabs with the bevel of a button and 3 px round corners. The chosen one is 2 px higher
  and wider and joins the page.
- **Sources**: [98.css](https://github.com/jdan/98.css) for the bevels, sizes and tabs.
- **Different on purpose**: the bar is 40 px instead of 28, with letters of 14 px; inactive title bars are
  darker for contrast; the menu shows no banner text of Microsoft; all icons except the start logo were drawn
  for this project.

### Windows 2000

- **Version**: Windows 2000, Windows Standard.
- **Recognisable by**: the shapes of Windows 98 in the warmer grey `#d4d0c8`, a title bar that runs from
  `#0a246a` to a lighter blue, a blue `#3a6ea5` desktop, smooth icons.
- **Letter**: Tahoma 11 px.
- **Versions of a project**: as in Windows 98, in `#d4d0c8` and with a softer bevel.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the definition starts from Windows 98.
- **Different on purpose**: the title bar ends in `#3f6fb5` instead of `#a6caf0` for contrast; icon names have a
  background; the menu shows no banner text of Microsoft.

### Windows XP

- **Version**: Windows XP, Luna in blue.
- **Recognisable by**: blue windows with round top corners and a 3 px frame; a title bar in several blue
  steps from `#0997ff` to `#003dd7` with a Trebuchet title and shadow; glossy 21 × 21 buttons, close in red;
  the green Start button with a slanted label; a bar in blue steps with a lighter tray; the menu with
  a blue header and an orange line; buttons with an orange edge on hover and a blue edge for the default one;
  a see-through window while dragging.
- **Letter**: Tahoma 11 px; titles in Trebuchet MS 13 px bold; Start in Franklin Gothic.
- **Versions of a project**: tabs from white to `#ecebe5` with a border of `#91a7b4`. The chosen one is `#fcfcfe`
  with an orange top from `#e68b2c` to `#ffc73c`; a tab under the pointer gets that top too.
- **Sources**: [XP.css](https://github.com/botoxparty/XP.css) for windows, buttons, fields, scrollbars and tabs.
  The bar, the Start button and the menu header were matched by eye.
- **Different on purpose**: the bar is 40 px instead of 30, with letters of 13 px; inactive title bars and
  window entries are darker for contrast; descriptions are 13 px; the menu has one column, because there are
  four items; all icons except the start logo were drawn for this project.

### Windows Vista

- **Version**: Windows Vista, Aero.
- **Recognisable by**: the glass windows of Windows 7 in a darker grey-green, a black glass bar with a shine
  over its upper half and labels in the entries, a round start button that sticks to the corner, a green and
  teal aurora as wallpaper.
- **Letter**: Segoe UI 12 px, or Tahoma when it is not installed.
- **Versions of a project**: the same as in Windows 7.
- **Sources**: the sheet of Windows 7; the definition starts from that one. Bar and wallpaper were matched by
  eye.
- **Different on purpose**: the same as in Windows 7; the Sidebar is left out.

### Windows 7

- **Version**: Windows 7, Aero in the standard blue.
- **Recognisable by**: glass windows with round corners, a white inner line and a soft shadow; a dark title
  with a white glow; title buttons that hang from the top edge, with a wide red close button; a 40 px dark
  glass bar with large icons and a round start button without text; buttons in two shades of grey that turn
  light blue on hover; a white content area with dark blue headings; a menu with a glass edge.
- **Letter**: Segoe UI 12 px, or Tahoma when it is not installed.
- **Versions of a project**: square tabs that look like the buttons. The chosen one is white, 2 px higher, and
  joins the white page.
- **Sources**: [7.css](https://github.com/khang-nd/7.css) for buttons, fields, scrollbars and tabs. Glass, bar and
  menu were matched by eye.
- **Different on purpose**: the glass is not transparent, so titles stay readable on every wallpaper; the
  bar shows the names of the windows, as in the setting "Never combine"; the wallpaper and all icons were
  drawn for this project, with a G on the start button; the menu has one column, because there are four items;
  icon names have a dark see-through background for contrast.

### Windows 8

- **Version**: Windows 8 in the standard blue.
- **Recognisable by**: flat and square windows in the colour of the wallpaper `#6fb7de`, the title in the
  middle, a red `#c75050` close button that hangs from the top edge, a menu of coloured tiles on dark purple
  like the Start screen, thin letters for headings.
- **Letter**: Segoe UI 12 px, or Tahoma when it is not installed. Headings in Segoe UI Light.
- **Versions of a project**: square tabs that look like the buttons, light blue under the pointer. The chosen
  one is white and 2 px higher.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the Start screen is a menu, not a full screen; the start button is in the bar, as in
  8.1; tiles are rows of the same width.

### Windows 10

- **Version**: Windows 10, light windows with a dark bar.
- **Recognisable by**: white windows with a line of 1 px in the accent `#0078d7`, title buttons of 46 × 30
  without edges, close turns red under the pointer, a nearly black bar with a light blue line under open
  windows, a dark menu, square blue controls.
- **Letter**: Segoe UI 12 px, or Tahoma when it is not installed.
- **Versions of a project**: flat square tabs with a line of `#d9d9d9`, `#d8eaf9` under the pointer. The
  chosen one is white and 2 px higher.
- **Sources**: [Fluent](https://learn.microsoft.com/windows/apps/design/) for sizes and colours; the rest
  matched by eye.
- **Different on purpose**: the blue of buttons and labels is `#0067b8` for contrast; the bar shows the names of
  the windows, as in the setting "Never combine"; there is no search field.

### Windows 11

- **Version**: Windows 11, light.
- **Recognisable by**: round corners of 8 px, soft shadows, a pale title bar, a light bar with a short line
  under every window and a longer blue one under the window in front, a menu that floats above the bar, buttons
  with round corners in `#005fb8`, a blue flower as wallpaper.
- **Letter**: Segoe UI Variable 12 px, or Segoe UI.
- **Versions of a project**: tabs without lines on a grey strip, as in Notepad and Explorer. The chosen one is
  a light tab with round top corners.
- **Sources**: [Fluent](https://learn.microsoft.com/windows/apps/design/) for sizes and colours; the rest
  matched by eye.
- **Different on purpose**: the start button is on the left, one of the settings, because the menu opens from
  there; the bar shows names, see Windows 10.

### Macintosh System 1

- **Version**: System 1.1 on the first Macintosh.
- **Recognisable by**: only black and white; a grey desktop made of dots; a title bar with six lines and the
  close box on the left; windows with a thin black shadow; buttons with round corners and a thick ring around
  the default one; chosen items in black.
- **Letter**: Chicago 12 px, as ChicagoFLF in `public/fonts/chicago/`; content in Geneva, or Verdana.
- **Versions of a project**: the system had no tabs. Boxes of one black line that join the page; the top line
  gets thicker under the pointer.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the arrangement is from the same pictures.
- **Different on purpose**: a box on the right minimizes, which the original did not have; open windows are in
  the menu bar; inactive titles are dark grey; pictures keep their colours.

### Mac OS 8

- **Version**: Mac OS 8 with the Platinum look.
- **Recognisable by**: a menu bar at the top with the apple menu; windows with a grey `#cccccc` frame and a
  black line; a title in the middle of a striped title bar, without stripes and boxes when inactive; the
  close box on the left and the collapse box on the right; buttons with round corners, and a thick black
  ring around the default one; dark blue `#333399` for chosen menu items; lavender scrollbars; an outline
  while dragging.
- **Letter**: Chicago 12 px, as ChicagoFLF in `public/fonts/chicago/`; content and icon names in Geneva, or
  Verdana when it is not installed.
- **Versions of a project**: slanted folder tabs on the left. The chosen one is light like the page, the others
  are darker.
- **Sources**: [new-dawn](https://github.com/npjg/new-dawn) for the frame, boxes and buttons, and Apple's
  Mac OS 8 Human Interface Guidelines for the arrangement and the
  [tabs](https://dev.os9.ca/techpubs/mac/HIGOS8Guide/thig-29.html) (figure 2-30).
- **Different on purpose**: open windows are listed in the menu bar, because the site needs a place for
  them; the bar is 36 px instead of 20, with letters of 15 px; all icons except the start logo were drawn for
  this project; desktop icons are on the left, because the Contact window would
  cover them on the right; a window has no zoom box, because its size is fixed; a row of tabs that is too
  long gets two arrow buttons, which Mac OS 8 did not have.

### Mac OS X

- **Version**: Mac OS X 10.2, Aqua in blue.
- **Recognisable by**: grey and white pinstripes; three round glass buttons on the left of the title bar, red
  and yellow, whose symbols only appear under the pointer and that turn grey in an inactive window; a title
  in the middle; no frame around the window, but a deep soft shadow; round gel buttons, blue for the default
  one; blue gel scrollbars; a white menu bar at the top with blue for the chosen item.
- **Letter**: Lucida Grande 12 and 13 px, or Lucida Sans Unicode when it is not installed.
- **Versions of a project**: gel tabs in the middle of the top edge, the chosen one blue.
- **Sources**: Apple's Aqua Human Interface Guidelines for the arrangement. Colours and tabs were matched by
  eye: no source for the tabs of 10.2 was found.
- **Different on purpose**: open windows are in the menu bar instead of a Dock, because every style shows
  them in the bar; that bar is 36 px instead of 22, with letters of 15 px; the zoom button is grey, because windows have a fixed size; the start button has the G of
  GuusOS instead of the apple; desktop icons are on the left, as in the classic Mac style; icon names have a
  dark see-through background for contrast; a row of tabs that is too long gets two arrow buttons.

### Mac OS X Leopard

- **Version**: Mac OS X 10.5.
- **Recognisable by**: one grey surface from `#d2d2d2` to `#a7a7a7` for the title bar instead of pinstripes, a
  see-through light menu bar, a menu with round lower corners, a deep shadow, a purple night sky.
- **Letter**: Lucida Grande 12 px, or Lucida Sans Unicode.
- **Versions of a project**: a row of joined light buttons in the middle of the top edge, the chosen one
  darker and pressed in.
- **Sources**: the sheet of Mac OS X; the definition starts from that one. The grey was matched by eye.
- **Different on purpose**: the same as in Mac OS X; there is no Dock; the start mark was drawn for this
  project.

### OS X Yosemite

- **Version**: OS X 10.10.
- **Recognisable by**: flat round buttons in red `#ff5f57`, yellow `#ffbd2e` and grey, a light title bar without
  shine, thin lines, flat blue buttons, a granite mountain as wallpaper, a letter without details.
- **Letter**: Helvetica Neue 12 px, or Arial.
- **Versions of a project**: a row of joined flat buttons in the middle of the top edge, the chosen one
  `#1a68d6` with white letters.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the zoom button is grey, because windows have a fixed size; open windows are in the
  menu bar; there is no Dock; the menu is not see-through.

### macOS Big Sur

- **Version**: macOS 11, light.
- **Recognisable by**: windows with corners of 10 px, a high title bar with a bold title, icons on squares with
  very round corners, a menu with rounded chosen items, a menu bar that takes the colour of the wallpaper, wide
  coloured waves.
- **Letter**: San Francisco 12 px through `system-ui` on a Mac, otherwise the letter of the system.
- **Versions of a project**: one grey bar in the middle of the top edge, with the chosen version as a white
  button in it.
- **Sources**: colours and sizes were matched by eye. The definition starts from OS X Yosemite.
- **Different on purpose**: the same as in OS X Yosemite; the title is in the middle, where Big Sur puts it on
  the left in windows with a toolbar.

### Ubuntu 8.04

- **Version**: Ubuntu 8.04 with GNOME 2 and the Human theme.
- **Recognisable by**: orange-brown title bars with round top corners, warm grey-beige `#efebe7` surfaces, a
  light panel at the top with the menu, orange for whatever is chosen, orange scrollbars, a brown wallpaper with
  a bird.
- **Letter**: DejaVu Sans 12 px, or Verdana.
- **Versions of a project**: the tabs of GTK 2: round top corners, and an orange line on top of the chosen
  one.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the panel at the bottom, which held the windows, is part of the panel at the top;
  the title bar is a little darker for contrast; the bird is not the heron of the original.

### Ubuntu 24.04

- **Version**: Ubuntu 24.04 with GNOME 46 and the Yaru theme.
- **Recognisable by**: a black panel at the top with bold white letters, light windows with corners of 12 px,
  round grey title buttons with minimize and maximize, orange `#e95420` accents, a purple and orange wallpaper.
- **Letter**: Ubuntu 13 px, or Noto Sans or Segoe UI.
- **Versions of a project**: the tabs of GTK: only the name on a grey strip, with an orange line below the
  chosen one and a grey line under the pointer.
- **Sources**: the definition starts from Fedora 40; Yaru colours matched by eye.
- **Different on purpose**: no dock at the side; the menu opens from the panel; orange buttons are `#c0410f` for
  contrast.

### Fedora 40

- **Version**: Fedora 40 with GNOME 46 as its makers ship it.
- **Recognisable by**: a black panel at the top, a dark menu with round corners, light `#fafafa` windows with
  corners of 12 px, a bold title in the middle, one round close button, flat grey buttons and fields without a
  line, blue `#3584e4` accents.
- **Letter**: Cantarell 13 px, or Noto Sans or Segoe UI.
- **Versions of a project**: the tabs of GTK: only the name on a grey strip, with a blue line below the chosen
  one and a grey line under the pointer.
- **Sources**: [libadwaita](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1.2/named-colors.html) for the
  colours; sizes matched by eye.
- **Different on purpose**: a minimize button, which GNOME only shows after a change in its settings; open
  windows are in the panel instead of the overview; blue buttons are `#1c71d8` for contrast.

### Kubuntu 24.04

- **Version**: Kubuntu 24.04 with KDE Plasma 5.27 and Breeze.
- **Recognisable by**: light grey `#eff0f1` windows with a slightly darker title bar, an icon on the left and
  thin arrows for minimize and maximize, a blue `#3daee9` edge and light blue surface for whatever is chosen, a
  light panel at the bottom with a line above the open windows, facets as wallpaper.
- **Letter**: Noto Sans 13 px, or Segoe UI.
- **Versions of a project**: the tabs of Breeze: joined boxes, the chosen one light with a blue line on top.
- **Sources**: [Breeze](https://bugs.kde.org/show_bug.cgi?id=433126) for the colours; sizes matched by eye.
- **Different on purpose**: the menu has one column; the title is centred against the whole bar.

### Linux Mint 22

- **Version**: Linux Mint 22 with Cinnamon and Mint-Y.
- **Recognisable by**: light windows with a green round close button, green `#2f8f4a` accents, a dark `#2b2b2f`
  panel at the bottom with a green line under the window in front, a dark menu, the mark of the system on a dark
  wallpaper.
- **Letter**: Ubuntu 13 px, or Noto Sans or Segoe UI.
- **Versions of a project**: the tabs of GTK: a grey strip, with the chosen one light and a green line below
  it.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the green is darker for contrast; the menu has one column without the row of
  favourites.

### Amiga Workbench 1.0

- **Version**: Workbench 1.0 in its four colours.
- **Recognisable by**: blue `#0050a0`, white, nearly black `#000020` and orange `#f08000`; a title bar with
  lines, the close box on the left and the depth gadget on the right; windows with thick white lines on the blue
  of the desktop; chosen items in the opposite colours.
- **Letter**: Topaz 13 px bold when it is installed, otherwise a monospaced letter.
- **Versions of a project**: the system had no tabs. Boxes of one white line on blue that join the page; the
  line is orange under the pointer.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); sizes doubled, because its pixels were not square.
- **Different on purpose**: one depth gadget instead of two, and it minimizes; the menu bar is always visible,
  not only with the right mouse button; the ball on the start button is from the demo of 1984, in the colours of
  Workbench.

### Atari TOS

- **Version**: TOS 1.0 with GEM on a colour screen.
- **Recognisable by**: a bright green desktop, white windows with double black lines, a title bar with lines,
  the bow tie that closes on the left, a white menu bar, chosen items in black.
- **Letter**: a monospaced letter, 13 px bold, for the system letter of 8 × 16.
- **Versions of a project**: the system had no tabs. Boxes of one black line that join the page; black with
  white letters under the pointer, as its menus.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the box on the right is an arrow that minimizes, which TOS did not have; open
  windows are in the menu bar.

### GEOS 2.0

- **Version**: GEOS 2.0 on the Commodore 64.
- **Recognisable by**: two colours, dark grey `#575753` on warm white `#efe9e7`; a desktop made of dots; a title
  in capitals between lines; two small boxes on the right; menus as boxes directly below the menu bar.
- **Letter**: the lookalike of MS Sans Serif, 11 px, for BSW.
- **Versions of a project**: the system had no tabs. Boxes with the line of its buttons that join the page;
  dark with light letters under the pointer.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); sizes doubled.
- **Different on purpose**: the left one of the two boxes minimizes; texts are `#4a4a46` for contrast; the two
  boxes are always there.

### RISC OS 3

- **Version**: RISC OS 3.11 on an Acorn Archimedes.
- **Recognisable by**: a grey desktop, an icon bar at the bottom, a cream `#eeeebb` title bar in the window in
  front and a grey one in others, the back icon and the close icon on the left, a menu with a grey title, blue
  headings.
- **Letter**: a monospaced letter, 13 px bold, for the system letter.
- **Versions of a project**: the system had no tabs. Slabs with the bevel of its buttons, `#eeeebb` under the
  pointer. The chosen one joins the page.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the arrangement is from the same pictures.
- **Different on purpose**: the back icon minimizes instead of putting the window behind the others; the menu
  opens from the start button instead of the middle mouse button; the icon bar lists windows, not programs.

### IRIX 5.3

- **Version**: IRIX 5.3 with Indigo Magic on a Silicon Graphics workstation.
- **Recognisable by**: a blue-grey `#4c719e` desktop, thick grey window frames with a bevel, bold slanted
  Helvetica in titles and menus, a window menu button on the left, fields in dusty pink, scrollbars with
  triangles, a menu like the Toolchest.
- **Letter**: Helvetica 13 px, titles bold and slanted.
- **Versions of a project**: raised tabs with the bevel of its buttons, darker when not chosen.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots).
- **Different on purpose**: the Toolchest is a menu in a bar at the top; the window menu button closes with one
  click; the maximize button is drawn as not available.

### NeXTSTEP 3.3

- **Version**: NeXTSTEP 3.3.
- **Recognisable by**: four greys: `#ffffff`, `#aaaaaa`, `#555555` and black; a black title bar in the window in
  front; the minimize button on the left and close on the right; a menu with a black title and separate raised
  items; scrollbar arrows and a knob with a dent; a blue-grey desktop.
- **Letter**: Helvetica 12 px, titles bold.
- **Versions of a project**: tabs with slanted sides, as GNUstep, its free successor, draws them. The chosen
  one has the grey of the page.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); of OPENSTEP 4.2, which has the same look.
- **Different on purpose**: the menu opens at the bottom left instead of the top left; the scrollbar is on the
  right; there is no Dock; minimized windows are entries in the bar.

### OS/2 Warp 4

- **Version**: OS/2 Warp 4 with its standard scheme.
- **Recognisable by**: a deep blue desktop with a pattern, a violet-blue `#2800aa` title bar that stops before
  three flat buttons, close as the first of them, grey `#cfcfcf` surfaces with thin bevels, blue headings, the
  WarpCenter as a bar at the top.
- **Letter**: WarpSans 12 px, or Tahoma.
- **Versions of a project**: the tabs of its notebook, at the top and in grey. The chosen one joins the page.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the arrangement is from the same pictures.
- **Different on purpose**: the WarpCenter shows the names of the open windows and is higher; the maximize
  button is drawn as not available.

### BeOS R5

- **Version**: BeOS R5.
- **Recognisable by**: a yellow `#ffcb00` tab that is not wider than its title and leaves the desktop visible
  next to it, grey `#d8d8d8` surfaces, a blue `#336698` desktop, a close box on the left, a scrollbar with a
  dent, the Deskbar.
- **Letter**: Swiss 721 12 px, or DejaVu Sans or Arial.
- **Versions of a project**: tabs with large round corners and a bevel. The chosen one has the grey of the
  page, the others are darker.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the arrangement is from the same pictures.
- **Different on purpose**: the zoom box on the tab minimizes, as a double click on the tab did; the Deskbar is
  a bar over the whole width; the tab has a smallest width so it stays easy to drag.

### Solaris 9

- **Version**: Solaris 9 with CDE 1.5.
- **Recognisable by**: a raspberry `#b24d7a` frame around the window in front, blue-grey `#aeb2c3` surfaces,
  thick bevels, a purple `#574c8f` desktop with a relief, cream fields, the Front Panel at the bottom with
  purple entries.
- **Letter**: Lucida Sans 13 px, or DejaVu Sans.
- **Versions of a project**: the programs that came with it had no tabs. Raised parts with the bevel of its
  buttons; the chosen one joins the page.
- **Sources**: colours measured in a screenshot of the [GUIdebook
  gallery](https://guidebookgallery.org/screenshots); the relief of the wallpaper was drawn for this project.
- **Different on purpose**: the Front Panel is a flat bar with the open windows instead of a box with drawers;
  the window menu button closes with one click.

### ChromeOS 117

- **Version**: ChromeOS 117 with Material You, light.
- **Recognisable by**: a light shelf with round shapes, a launcher button at its start, windows with corners of
  12 px and a pale blue title bar, buttons and chosen items as pills, blue `#0b57d0` accents, a quiet landscape.
- **Letter**: Google Sans 13 px, or Roboto, Noto Sans or Segoe UI.
- **Versions of a project**: the tabs of the Chrome browser: a light blue strip, with the chosen one white
  like the page.
- **Sources**: none; colours and sizes were matched by eye.
- **Different on purpose**: the launcher is a menu; the shelf shows the names of the windows; the ball on the
  start button is drawn after the mark of the browser.
