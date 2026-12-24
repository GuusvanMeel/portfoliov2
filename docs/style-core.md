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
   in `README.md`. Exceptions for now: the start logos of Windows 98, Windows XP and Mac OS 8, and the
   wallpaper of Windows XP.
9. Windows and what is in them have the sizes of the original. The bar does not: it is at least 36 px high,
   because the original bars are too small on a present screen.
10. The desktop always keeps 40 px free at the top and at the bottom, also on the side without a bar. Icons and
    windows stay in the same place when the style changes. A bar is therefore never higher than 40 px.

## Parts

The parts hold Tailwind classes unless the description says otherwise. An empty text is allowed when the
original has nothing there; use `hidden` to leave a part out completely.

### System

| Part          | What it is                                                                        | States |
| ------------- | --------------------------------------------------------------------------------- | ------ |
| `system.name` | Not a class: the full name, as visitors see it in the theme switcher and the tray | –      |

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

A tile for every style, with its start logo above its full name. The logos come from `icons.files`, so a new
style appears by itself.

| Part                         | What it is                                                        | States               |
| ---------------------------- | ----------------------------------------------------------------- | -------------------- |
| `themeSwitcher.option`       | A tile                                                            | hover, active, focus |
| `themeSwitcher.optionActive` | The tile of the style that is on. Replaces `themeSwitcher.option` | chosen, focus        |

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

### Icons

PNG files in `public/icons/<style>/`. Each is at least 32 × 32 and at most 30 KB, has a transparent
background, and is different from the others. Files that are drawn with sharp pixels
(`[image-rendering:pixelated]`) are exactly 32 × 32. A test checks this.

| Part                         | File                | Where                                                              |
| ---------------------------- | ------------------- | ------------------------------------------------------------------ |
| `icons.files.start-button`   | `TaskbarLogo.png`   | Start button, and the tile of the style in the theme switcher      |
| `icons.files.theme-switcher` | `ThemeSwitcher.png` | Menu, title bar and window entry of the theme switcher             |
| `icons.files.about`          | `About.png`         | Menu, title bar and window entry of About me                       |
| `icons.files.contact`        | `Contact.png`       | Menu, title bar and window entry of Contact                        |
| `icons.files.admin-login`    | `Login.png`         | Menu                                                               |
| `icons.files.project`        | `Project.png`       | A project without a picture: desktop, title bar and window entry   |
| `icons.className`            | –                   | How icons are drawn at full size; smaller ones are always smoothed |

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
4. Add the six icons to `public/icons/<style>/`, the arrows to `public/scrollbars/<style>/` when the
   scrollbar has them, and a font to `app/globals.css` with its licence next to the file.
5. Look at it in the browser: two windows (active and inactive), the open menu, a project window with
   pictures, a long description, a selected icon, the Contact form, and everything with Tab.
6. Say in `originals` of `cypress/e2e/styles.cy.ts` where the original has its bar, close button, minimize button and title.
   All other tests go through every style by themselves: `npx vitest run features/theme` and
   `npx cypress run --spec cypress/e2e/styles.cy.ts`.

No component has to change. If one does, the contract misses something: add a part or a metric, describe it
here and fill it in for every style.

## Reference sheets

Sizes are the pixels of the original at 100%.

Different on purpose in every style: the arrow keys only move over the tabs of the versions, and Enter or Space
chooses. In Windows the arrow keys choose right away, which would load the pictures of every version passed.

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

### Classic Mac OS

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
