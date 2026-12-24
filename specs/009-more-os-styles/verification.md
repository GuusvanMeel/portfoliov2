# Verification: More styles of real operating systems

Date: 2026-12-24. Local, production build, test database.

## Checks

| Check                                  | Result                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------ |
| Types, ESLint                          | pass                                                                     |
| Prettier                               | pass, except `.github/workflows/main.yml`, which this spec did not touch |
| Vitest, complete                       | 702 of 702 pass                                                          |
| Production build                       | pass                                                                     |
| Cypress, complete, on production build | 96 of 96 pass (see below)                                                |
| Lighthouse, `/`                        | 97 / 100 / 100 / 100, median of three runs                               |
| Lighthouse, `/login`                   | 100 / 100 / 100 / 66, one run; the same as before |
| Lighthouse, `/admin`                   | not run                                                                  |
| CI pipeline                            | not run: it does not run on this branch without a pull request           |

How the complete Cypress suite ran: `styles`, `startMenu`, `desktop` and `windowDragging` only read, so they ran at
the same time and without a reset of the database. The other five files ran after each other, with the reset. After that
the focus of two styles was corrected and the focus test was added; `styles.cy.ts` ran again on the final build, the
other files did not.

## Sabotage

Every new or changed end-to-end test was seen to fail for the reason it guards. All sabotage was undone.

| Test                                                 | Broken on purpose                       | Failure                                    |
| ---------------------------------------------------- | --------------------------------------- | ------------------------------------------ |
| Start menu: every theme, and they fit in the width   | names of the tiles cannot wrap          | content 342 px wide in 324 px              |
| Start menu: groups from old to new                   | groups ordered from new to old          | first of Windows is `Win11`, not `Win1`    |
| Start menu: a new theme after a reload, tile in view | the list does not scroll to the tile    | bottom of the tile at 1142 px, not 483     |
| Start menu: space between the tiles                  | 6 px between the tiles                  | gap 6 instead of 8                         |
| Styles: readable texts                               | light grey texts in GEOS                | contrast 2.88, with the names of the texts |
| Styles: readable names under the desktop icons       | the same                                | contrast 2.88 for six names                |
| Styles: keyboard focus                               | not needed: found a real fault in Amiga | the Send button is named                   |

Component tests: without the scrolling, the three tests for the tile in view failed; with the other order, the test of
each group failed.

A first sabotage of the two contrast tests changed nothing that visitors see, so the tests passed. That proved
nothing; it was repeated with the change in the table.

## Faults that the tests found in the new styles

- Windows 3.1: the menu was 5.5 px away from the bar.
- Windows 1.0, 3.1, 10, Atari TOS and RISC OS: symbols between two pixels.
- Ubuntu 8.04: contrast 4.2 in the title bar.
- Amiga and Solaris 9: no visible keyboard focus on Send and on the text fields.
- The larger theme switcher touched About me at 1280 px. It opens a little further to the left now.
- Windows opened on parts of a pixel at some widths of the browser. The place is rounded now.

Two tests logged a check for every pair of tiles or every text, which took minutes with 32 styles. They now collect
the faults and do one check for each style, with the same limits.

## Size of the start page

Compared with the version of spec 008 on the same computer, in kB as sent.

|                    | Five styles | 32 styles |
| ------------------ | ----------- | --------- |
| Scripts            | 215         | 231       |
| Stylesheets        | 18          | 29        |
| Pictures           | 778 (9)     | 820 (26)  |
| Performance, median | 97          | 97        |

So the definitions stay in the bundle (decision R4).

## Looked at in the browser

Each of the 27 new styles in Chromium at 1100 × 720: the switcher and Contact after loading, a project window with
pictures, the open menu with an item under the pointer, an active and an inactive window, and the scrollbar.

## Version tabs, after the merge with spec 008

Every new style has the tabs of its own system, or the lines and bevels of its buttons when the system had no tabs.
Looked at in Chromium in all 32 styles: a row of three, a row of ten with the arrows, and a tab under the pointer.

| Check                                              | Result                          |
| -------------------------------------------------- | ------------------------------- |
| Types, ESLint, Prettier (all files)                | pass                            |
| Vitest, complete                                   | 869 of 869 pass                 |
| Cypress, all 11 files, on production builds        | 117 of 117 pass                 |
| Room for the description, every layout and style   | at least 180 px, nothing scrolls |

The last change was in `hooks/useRowScroll.ts`. After it, everything of Vitest and the two Cypress files with tabs ran
again (`projectVersions`, `adminVersions`); the other nine ran on the builds just before it.

Faults that the tests of spec 008 found:

- Windows 1.0, Amiga, Atari TOS and RISC OS left 34 to 51 px for the description in one layout. The names of the
  techniques have letters of 11 px there now, as in the styles with bitmap letters.
- In every style with its own font: when that font loaded late, the row of tabs jumped back to the chosen version
  while the visitor was scrolling. The row stays in place now. Two component tests guard this. Each was seen to fail:
  one without the check for the place of the visitor (0 instead of 290 px), one when a version that was chosen after
  scrolling did not count as in view.

## Still open

- The mark "matched by eye" in a reference sheet means that no picture was measured. Compare those styles with your
  own memory of the systems.
- No letters were added. Ubuntu, Noto Sans, Cantarell and Topaz only show when the visitor has them.
- Not tried in Firefox or Safari, or with a screen reader.
