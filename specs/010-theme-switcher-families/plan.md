# Implementation Plan: Theme Switcher With Four Buttons

**Branch**: `Development` (no branch of its own) | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/010-theme-switcher-families/spec.md`

## Summary

The list of 32 tiles becomes four buttons, each with a menu. The menu is a popover right after its button: the browser
draws it above all windows, and Tab still goes from the button into the menu. The buttons take over the look of the tiles,
and the menus that of the start menu, so the style core only gets one new symbol. The window becomes as high as its content.

## Technical Context

- **Language and framework**: TypeScript 5 (strict), Next.js 16.5, React 19, Tailwind CSS 4, CSS modules. No new package.
- **Storage**: only the existing `theme` cookie. No database change.
- **Testing**: Vitest in Chromium (component, hook, `placeMenu`, window height) and in Node (style core, logo files);
  Cypress (`themeSwitcher.cy.ts` new, `startMenu.cy.ts` and `styles.cy.ts` changed); Lighthouse in the pipeline.
- **Platform**: desktop browsers with popovers: Chrome 114, Firefox 125, Safari 17 or later.
- **Performance**: 0 logos of the list when the site opens. The four new logos are at most 30 KB each.
- **Constraints**: the window stays 344 px wide and does not move; menus stay clear of the 40 px for the bar.
- **Scale**: 4 kinds, 32 styles, 4 new pictures.

Nothing is left to clarify; see [research.md](./research.md).

## Constitution Check

| Principle | Result                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| I         | The theme switcher stays an app in a window; its menus look like the menus of the system                                                          |
| II        | Looks come from the definitions. No component asks for the name of a style. A new style needs only its definition                                 |
| III       | Colours and borders are classes in the definitions; sizes and places are in CSS modules. Only the calculated place of the menu is an inline style |
| IV        | Opening and closing is in `hooks/useMenu.ts`, the place in `features/theme/placeMenu.ts`                                                          |
| V         | Not touched                                                                                                                                       |
| VI        | Windows are only drawn in the browser, and no menu is open at the start, so both renders stay equal                                               |
| VII       | The names of the kinds are in `content/en.ts`                                                                                                     |
| VIII      | Real buttons with names and states, usable with the keyboard, visible focus, contrast of 4.5:1                                                    |
| IX        | Component and end-to-end tests are part of this spec; every new or changed end-to-end test is sabotaged                                           |
| X         | Names and imports follow the conventions                                                                                                          |
| XI        | No package. The start menu and the switcher share one hook; the tiles, their headings and the drawn examples go                                   |

No violations, before the research and after the design.

## Project Structure

### Documentation (this feature)

```text
specs/010-theme-switcher-families/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/theme-switcher.md
├── checklists/requirements.md
├── tasks.md                     # made by /speckit-tasks
└── verification.md              # made while building: sabotage and results
```

### Source code

```text
components/ThemeSwitcher/
  ThemeSwitcher.tsx, .module.css, .test.tsx    the line, the four buttons, which one is open
  ThemeMenu.tsx, .module.css                   new: the popover with the styles of one kind
components/StartMenu/StartMenu.tsx             uses the shared hook
components/DraggableWindow/                    height "auto"; the outline gets the measured size
hooks/useMenu.ts, .test.tsx                    new, from features/desktop/useStartMenu.ts, which goes
features/theme/placeMenu.ts, .test.ts          new: where the menu opens
features/theme/themeFamilies.ts                + logo of each kind
features/theme/types.ts                        two parts renamed, glyphs.check added
features/theme/themes/*.ts                     pressed look, open look, check mark
features/theme/iconFiles.server.test.ts        + the four logos
features/windows/appDefinitions.tsx            the theme switcher gets height "auto"
features/windows/useWindowDrag.ts              also gives the size while dragging
content/en.ts                                  "Mac" and "Various"
public/icons/kinds/                            new: windows.png, macintosh.png, linux.png, other.png
cypress/support/windows.ts                     chooseTheme opens the menu first
cypress/e2e/themeSwitcher.cy.ts                new, with the part "themes" of startMenu.cy.ts
cypress/e2e/startMenu.cy.ts, styles.cy.ts      changed
cypress/support/hover.ts                       also holds the mouse button down
components/Desktop/Desktop.tsx                 + data-window-layer
docs/style-core.md, docs/backlog.md, README.md updated
```

**Structure Decision**: the folders that exist. `useMenu` goes in `hooks/`, because two features use it.

## Order of Work

1. **Base**: `useMenu` with the start menu on it, `placeMenu`, and windows with height `"auto"`. Nothing looks different yet.
2. **Logos**: the four pictures and their file test.
3. **Style core**: rename the two parts, add `glyphs.check`, and update the document in the same step, because a test keeps
   them equal.
4. **Theme switcher**: the buttons and the menu, with component tests. `chooseTheme` changes in the same step, because nearly
   all end-to-end tests use it.
5. **All styles**: pressed and open looks in 32 styles, each looked at in the browser.
6. **End-to-end tests**, each sabotaged.
7. **Finish**: documents, remove the drawn examples of the layouts, then the whole suite once, and one commit.

## Risks

| Risk                                                                                                                                              | What is done about it                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| A start menu made for one side of the screen looks odd when it drops down (round corners on one side in Windows XP, Vista and 7, and in Mac OS X) | Looked at in step 5. If it is ugly, a part `themeSwitcher.menu` is added for all styles |
| Letters on the test server are wider than on Windows                                                                                              | About 6 px is left beside the widest name; the fit is tested in every style             |
| The start menu now also closes when Tab leaves it                                                                                                 | Small change on purpose (research R3); gets its own test                                |
| Going through 32 styles takes one press more each time, so tests are slower                                                                       | Checks that need the same open menu share one round through the styles                  |

## Complexity Tracking

No deviations.
