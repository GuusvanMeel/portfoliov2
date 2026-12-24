# Verification: Style core and more faithful OS styles

Date: 2026-12-24. Local, production build, test database.

## Checks

| Check                                    | Result          |
| ---------------------------------------- | --------------- |
| Types, ESLint, Prettier                  | pass            |
| Vitest, complete | 419 of 419 pass |
| Production build                         | pass            |
| Cypress, complete, on production build   | 89 of 89 pass     |
| Lighthouse, SonarQube, CI pipeline       | not run         |

The pipeline does not run on this branch without a pull request.

## Sabotage

Every new or changed check in the end-to-end tests was seen to fail for the reason it guards. Tests that only run
for two more styles now were not broken again. All sabotage was undone.

| Test                                                | Broken on purpose                               | Failure                               |
| --------------------------------------------------- | ----------------------------------------------- | ------------------------------------- |
| Styles: only the window in front looks active       | every window drawn as active                    | both title bars look the same         |
| Styles: bar, menu and title bar parts               | classic Mac bar at the bottom                   | bar at 696 instead of 0               |
| Styles: side of the minimize button (added later)   | Mac OS X minimize button moved to the right | side is `right` instead of `left` |
| Styles: symbols                                     | a minimize symbol wider than its button         | Win98 minimize sticks out             |
| Styles: symbols, after its change (see below) | XP minimize symbol hidden | symbol has no width |
| Start menu: icons start at the top left | margin of 4 px around the icons | [4, 4] instead of [0, 0] |
| Styles: readable texts                              | light grey tray text in classic Mac             | contrast 2.1                          |
| Admin: program icon of a new project                | a missing `Project.png`                         | picture has no width                  |
| Project pictures: readable controls                 | light grey text in the XP picture bar           | contrast 2.8                          |
| Window dragging: windows in place in another theme  | windows 30 px to the right with a bar at the top | left 700 instead of 640               |
| Styles: readable names under the desktop icons | no background behind the names in Mac OS X | contrast 1.56 |

Component tests: a renamed part in `docs/style-core.md` failed for every style; a missing icon file failed;
a grab area that ignores buttons on the left failed.

The first attempt at the admin and picture sabotage ran on the development server, where tests click before a
page is ready. It proved nothing and was repeated on a production build: only the broken tests failed there.

The first complete Cypress run failed twice (87 of 89), and both were followed up before the second run:

- The icons had a margin of 4 px, against FR-006 of spec 005 ("at the top left without a gap"). The margin was
  removed. The test now expects the icons directly below a bar at the top.
- The greyed zoom button of Mac OS X has no symbol on purpose. The test now allows that for the maximize button
  only; every other symbol must be drawn.

After these runs the icon names of Windows 7 and Mac OS X got a dark see-through background: at least 4.5 on every
colour of the wallpaper, instead of about 1.5 on the lightest. For this change only the tests that measure
contrast (`styles.cy.ts`, `projectPictures.cy.ts`: 20 of 20) and the tests of the themes (64 of 64) ran again.

## Looked at in the browser

Each style with an open menu, an active and an inactive window, a project window with pictures, a selected icon
and a scrollbar, at 1280 × 800 in Chromium.

## For the maintainer

- Compare the look with your own memory of the systems; the parts matched by eye are named in the reference
  sheets of `docs/style-core.md`.
- Not tried: Firefox and Safari (their scrollbars use the fallback), and a screen reader.
- Names under desktop icons in Windows XP lie on a photo. They rely on their dark shadow; no test measures them.

## After the first review

Changed: a larger bar in four styles, a theme switcher with logos and full names, and 12 app icons drawn again.

| Check                                      | Result                                              |
| ------------------------------------------ | --------------------------------------------------- |
| Types, ESLint, Prettier, production build  | pass                                                |
| Vitest, complete                           | 419 of 419 pass                                     |
| Cypress, complete                          | 91 of 93 pass; both failures fixed                  |
| Cypress, the two files with a failure again | 33 of 33 pass (`startMenu.cy.ts`, `desktop.cy.ts`) |

The two failures: the switcher was 2 px too low in Windows 7 (its height is now 258 px), and a test in
`desktop.cy.ts` still expected the technical name in the bar. The complete suite did not run again after these.

| Test                                               | Broken on purpose                      | Failure                       |
| -------------------------------------------------- | -------------------------------------- | ----------------------------- |
| Start menu: offers every theme                     | Mac OS X with its technical name       | the list of names differs     |
| Start menu: logo and full name of every theme      | Mac OS 8 with the logo of Mac OS X     | 4 logos instead of 5          |
| Start menu: space between the tiles                | no space                               | 0 instead of at least 8       |
| Styles: bar that is large enough                   | Mac OS X with a bar of 24 px           | 24 instead of at least 36     |
| Desktop: applies every theme to the bar            | not on purpose: the old name in the test | the bar has another name    |

## After the second review

Changed: 40 px stay free at the top and at the bottom in every style, and the symbols of the title buttons are in the
middle, in Windows 98 on whole pixels.

Types, ESLint, Prettier, the production build, Vitest (419 of 419) and the complete Cypress suite (93 of 93) pass.

| Test                                         | Broken on purpose                              | Failure                             |
| -------------------------------------------- | ---------------------------------------------- | ----------------------------------- |
| Styles: bar, menu and title bar parts        | the free space at the top follows the bar      | windows from 32 instead of 40       |
| Start menu: only project icons               | the same                                       | first icon at 32 instead of 40      |
| Window dragging: windows in place            | the same                                       | top 164 instead of 172              |
| Styles: symbols in the middle                | the maximize symbol not centred                | 2.5 px too high in Windows 98       |
| Styles: symbols on whole pixels              | the version before the fix                     | 3.5 and 2.5 instead of 4 and 3      |

The other changed numbers in `windowDragging.cy.ts` and `projectPictures.cy.ts` follow from the new place where windows
open; those tests were not broken on purpose again.
