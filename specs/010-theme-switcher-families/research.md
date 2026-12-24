# Research: Theme Switcher With Four Buttons

Measured on 2026-12-24 in Chromium at 1280 × 720, in all 32 styles, on the site as it was after spec 009.

## R1. How can a menu hang outside a window that cuts off its content?

The content of a window scrolls (`overflow: auto`), and its container is moved with `transform`. A normal menu inside it
would be cut off, and `position: fixed` would count from the window instead of the screen.

- **Decision**: The menu is an element with `popover="manual"`, directly after its button. The browser draws it above
  everything, and it stays in its place in the document.
- **Rationale**: Tested in a small page with the same structure, with Cypress 15.18 in Electron 138: the menu is visible,
  starts exactly at the button, can be pressed over a window that lies in front, and Tab goes from the button through
  the menu to the next button. CSS variables and letters of the style are inherited as usual. No package is needed.
- **Alternatives**: A React portal at the end of the desktop: Tab would go to the end of the page, so the order has to be
  repaired by hand. `popover="auto"`: closes by itself, but then the browser and React both decide whether it is open.
  A larger window: against FR-018.
- **Note**: The browser gives a popover its own colours, border and margin. The popover is therefore an empty wrapper
  that resets those in the CSS module, with the panel of the style inside it. A class of a style cannot override a CSS
  module (rule 3 of the style core).
- **Limit**: Needs Chrome 114, Firefox 125 or Safari 17. In an older browser `showPopover` does not exist; it is called
  only when it does, so nothing breaks, but the menu may be cut off.

## R2. Where does the menu open?

- **Decision**: A pure function `placeMenu(button, menu, area)`. The area is the window layer, which already keeps 40 px
  free for a bar at the top and at the bottom.
  - Below the button when the whole menu fits there; otherwise above when it fits there; otherwise on the side with the
    most room, as high as that room, and it scrolls.
  - The panels of seven styles have a margin of 2 to 4 px of their own, so a gap of at most 4 px is allowed.
  - The left sides are equal; near the right edge the menu moves to the left until it fits.
- **Rationale**: Easy to test without a browser, like `clampWindowPosition`. It never covers its own button.
- **Alternatives**: CSS anchor positioning: not in every browser that people use.
- When the browser window changes size, the menu closes, as system menus do. Following it needs more code for something
  nobody does.

## R3. How does the menu close?

- **Decision**: `features/desktop/useStartMenu.ts` becomes a shared hook `hooks/useMenu.ts`, used by the start menu and the
  four buttons. It closes on a press outside, on Escape, and when the focus goes to something outside.
- **Rationale**: The start menu does the first two already. The third is needed for FR-006, and also gives the start menu
  what the edge case "Start menu" asks: with only the keyboard, both menus could otherwise be open together.
- The open kind is one value in the theme switcher (`ThemeFamily | null`), so two open menus cannot exist.
- A press is `pointerdown`, not `mousedown` as now: dragging starts with it too, so the menu is gone before the window moves.
- A press outside also does its normal work, as with the start menu now.
- The focus only counts as gone when it goes to another element. Switching to another program keeps the menu open.
- Minimizing or closing the window removes the component, so it always starts again without an open menu.

## R4. Which parts of the style core give the look?

| What          | Part                                                       | Change                                     |
| ------------- | ---------------------------------------------------------- | ------------------------------------------ |
| Closed button | `themeSwitcher.kind`, now `themeSwitcher.option`           | Renamed; gets a pressed look where missing |
| Open button   | `themeSwitcher.kindOpen`, now `themeSwitcher.optionActive` | Renamed; differs by more than colour       |
| Menu          | `startMenu.panel`, `startMenu.list`, `controls.scrollbar`  | None; the banner is left out               |
| Line          | `startMenu.item`                                           | None                                       |
| Chosen line   | `glyphs.check`, a check mark in front of the logo          | New                                        |

- **Rationale**: The tiles were a logo above a name, just like the new buttons, so their look fits. The start menu is the
  only menu that every style already has, with measured contrast. One new symbol is less than new classes in 32 styles.
- **Alternatives**: `controls.button` for the four buttons: in styles with round buttons a button of 70 px high looks wrong.
- Every line keeps space for the mark, so the logos stay below each other. The check mark takes the colour of the text.
- The padding of a line is the same in every style and set in the CSS module: about 38 px per line. The values of the start
  menu would give lines of up to 48 px.
- **More than colour**: an open button differs in form (thicker edge, bevel turned in, bold) or in lightness by at least
  3:1. Kubuntu, Mac OS X, Mac OS X Leopard, Ubuntu 8.04, Windows Vista, 7 and 8 now only change colour and need an edge.

## R5. Do the names fit, and how high is the window?

- The widest name, "Windows", is 43.7 to 56.7 px wide. The space for the four buttons is 302 to 324 px, so a button is at
  least 71 px wide with gaps of 6 px, and has about 63 px inside. **The width of the window stays 344 px.**
- Title bar and frame take 21 to 41 px, and the line with the present style 16.5 to 19.5 px, so one fixed height cannot fit
  every style.
- **Decision**: `AppDefinition.height` may be `"auto"`: the window is as high as its content, about 140 to 165 px. Only the
  theme switcher uses it. The outline that moves while dragging gets the measured size.
- **Alternatives**: A metric per style: 32 values that go wrong with every other letter.
- The start place does not change: at 1280 px it is from 230 to 574 px, clear of the project icons, About me and Contact.
- The longest line (Amiga Workbench 1.0, 166 px, with a year of 35 px) gives a menu of at most about 310 px wide.

## R6. The four logos

- **Decision**: Four PNG files of 96 × 96 px in `public/icons/kinds/`, at most 30 KB each, shown at 36 px above the name.
  The penguin was drawn already, for the examples of the layouts. The apple is one plain dark apple in the shape of the white one in
  `public/icons/macYosemite/TaskbarLogo.png`, which was drawn for this project. The flag is the present Windows XP logo. The picture
  of Various is made of the present logos of ChromeOS, Amiga, NeXTSTEP and BeOS, two by two.
- All get a white outline of about 1.5 px as shown. Contrast with every background of the present tiles (normal, pointed
  at, pressed and chosen):

| Logo                  | Result                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| Apple, penguin        | White or their own dark colour is always at least 3:1                                                |
| Flag, Various         | On `#c0c0c0` white has 1.8, and the flag 1.1 to 3.0; on `#aaaaaa` white has 2.3, the flag 1.4 to 2.3 |
| With a line `#222222` | White or the line is always at least 3:1; on `#aaaaaa` the line has 6.8                              |

- **Decision**: The flag and the four small logos get a dark line of about 1 px between the picture and the white outline.
  FR-003 and FR-017 were made more precise for this.
- **Not used**: the apple in the examples of the layouts. It is exactly the path of [Simple Icons](https://github.com/simple-icons/simple-icons).
  That project is CC0, but its disclaimer says that this does not have to hold for every icon in it.
- The paths are in `features/theme/themeFamilies.ts`, not in the definitions: they do not differ between styles.

## R7. When are the logos of the styles loaded?

- **Decision**: The lines exist only while their menu is open, so the browser cannot ask for their logos earlier. Names
  and years are text, and every logo has a fixed place of 32 × 32 px.
- The logo of the present style is on the start button too, so it is already there.

- A test holds the logos back and compares every place before and after they arrive.

## R8. What happens to the present tests?

- `chooseTheme` in `cypress/support/windows.ts` first opens the menu. It has its own list of the kind of each style, not
  the one of the site. All other uses in the end-to-end tests keep working through it.
- The part "themes" of `startMenu.cy.ts` moves to a new `themeSwitcher.cy.ts` and is rewritten for menus. The check of
  the space between tiles is removed (FR-024).
- `styles.cy.ts` goes through all styles for contrast and focus; the buttons and the menu are added there.

## R9. How is Lighthouse compared fairly?

- **Decision**: Two comparisons, each the median of three runs. Local: before the first change and after the last one, on the
  same computer with nothing else running. Pipeline: the last green run on `Development` before this spec with the run after
  the push. Accessibility, best practices and SEO may not be lower; performance at most 2 points.
- **Rationale**: Another computer gives other scores, so a local run says nothing about a pipeline run.
