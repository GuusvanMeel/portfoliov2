# Verification: Theme switcher with four buttons

Date: 2026-12-24. Local, production build, test database.

## Checks

| Check                                  | Result                            |
| --- | --- |
| Types, ESLint, Prettier | pass |
| Vitest, complete | 920 of 920 pass |
| Production build | pass |
| Cypress, complete, on production build | 124 of 124 pass (see below) |
| Lighthouse | no score lower (see below) |
| CI pipeline | run 51638068215 (b40118b): 123 of 124 end-to-end tests pass; the other one is the unreliable test below |

How the complete Cypress suite ran: `themeSwitcher`, `styles`, `startMenu`, `desktop` and `windowDragging` only read, so they
ran at the same time and without a reset of the database. The other seven files ran after each other, with the reset.

## Sabotage

Every new or changed end-to-end test was seen to fail for the reason it guards. The sabotages were combined in two
builds, and all of them were undone.

| Test                                                    | Broken on purpose                                                 | Failure                                          |
| ------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------ |
| Theme switcher: only four buttons, completely in view   | fixed window height of 120 px                                     | content 121 px high in 118 px                    |
| Theme switcher: styles of a kind from old to new        | order from new to old                                             | Windows starts with `Win11`, not `Win1`          |
| Theme switcher: every style with two presses, marked    | mark on the styles that are not chosen                            | the other lines are found as marked              |
| Theme switcher: every way to close                      | 1: a press outside does nothing. 2: no closing at a new size      | the menu is still there, both times              |
| Theme switcher: window dragged, minimized or closed     | a press outside does nothing                                      | the menu is still there while dragging           |
| Theme switcher: on the screen, near every edge          | the menu always starts at the left side of its button             | left side at -5.5 px                             |
| Theme switcher: low browser window                      | no scrolling to the chosen style                                  | bottom of the line at 580 px, not 388            |
| Theme switcher: logos only when the menu opens          | the page always asks for the logo of BeOS                         | `beOs` is requested with only `WinXP` expected   |
| Theme switcher: only the keyboard                       | the focus does not return to the button                           | the button does not have the focus               |
| Theme switcher: style after a reload                    | the choice is not saved                                           | `WinXP` instead of `classicMac`                  |
| Theme switcher: old debug theme, both tests             | the choice is not saved                                           | `WinXP` instead of `Win98`                       |
| Start menu: Tab past the last item                      | losing the focus does not close a menu                            | the start menu is still there                    |
| Start menu: only project icons on the desktop           | a fifth button on the desktop itself                              | five found, four expected                        |
| Styles: keyboard focus                                  | no focus look on the open button of Windows 95 and 98             | the open button is named                         |
| Styles: names on one line and completely                | wide letters on the buttons                                       | "Windows" and "Various" are named                |
| Styles: states of every part                            | the open button of Kubuntu has no edge                            | "kubuntu open without colour"                    |

Component tests: without the return of the focus, four tests in `ThemeSwitcher.test.tsx` and `useMenu.test.tsx` failed. With the
styles in another order for Tab, four tests under "with the keyboard" failed.

The test of all states (FR-017) reads the edge of each logo from its pixels. In rows that run along the edge the pixels are
mixed, so 95% of the edge has to reach 3:1, not every single row.

## Faults that the tests found

- Amiga Workbench 1.0: the open button differed from the others by colour only, just below 3:1. It has a thicker white
  edge now.
- `grabPoint` in `cypress/support/windows.ts` took the middle of the title bar left of the first button. In styles with the
  buttons on the left that is 6 px of space, or the button itself. It takes the widest free part now when that space is narrow.

## An unreliable test, corrected afterwards

"Loads no pictures of a version before it is chosen" failed in the pipeline of pull request 69, on the commit before this
spec, and again after the push of this spec: three pictures asked for instead of two. It was the first picture twice.

- React and `next/image` both set the address of a picture again when it is on the page. A fast browser makes one request of
  that. The replacement pictures of the tests were sent with `no-store`, so a slow browser had to ask again.
- Visitors do not have this: with the real pictures of Cloudinary, which may be kept, a browser made five times slower asked
  for every picture once, four out of four times. The site was not changed.
- The replacements have the header of the real pictures now, the cache is cleared before each test, the test makes the
  browser five times slower, and a failure names the pictures.
- Proof, in a browser made five times slower: with `no-store` the test failed 9 of 10 times, with the new header 0 of 10.

## Lighthouse before and after

Performance / accessibility / best practices / SEO, the median of three runs. Local is compared with local, and the
pipeline with the pipeline (research R9).

| Page | Local before | Local after | Pipeline before (run 51627575200) | Pipeline after (run 51638068215) |
| --- | --- | --- | --- | --- |
| `/` | 98 / 100 / 96 / 100 | 98 / 100 / 96 / 100 | 98 / 100 / 96 / 100 | 98 / 100 / 96 / 100 |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/admin` | 100 / 96 / 100 / 69 | 100 / 96 / 100 / 69 | 100 / 96 / 100 / 69 | 100 / 96 / 100 / 69 |

The local measurement before the change was made with a kept build of the old version, when no pipeline used the test
database.

## Styles looked at

All 32 styles, in Chromium at 1280 × 720: the four buttons with their logos normal, pointed at, pressed, focused and open,
with a menu below its button. Also with
the window low on the screen, where the menu opens above its button.

- All 32 are right. The round corners of the start menus on one side do not look odd, so there is no extra part in the
  style core for this menu.
- The window is 140 to 164 px high; the menus are 195 to 290 px wide and 196 to 486 px high.
- Styles with space around their menus (Kubuntu, Fedora, Ubuntu 24.04, Big Sur and others) keep 2 to 4 px between the
  button and the menu.

## Quickstart

Walked through on the production build, with a script that drives Chromium with a real mouse and keyboard, not by a person.

| Step                  | Result                                                                                             |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| 2. The start          | the line and four buttons, no menu; only the logo of Windows XP requested                          |
| 3. Linux, then Mac    | five and six styles from old to new; a press beside it closes the menu                             |
| 4. One of each kind   | Windows 98, System 1, Linux Mint 22 and OS/2 Warp 4; the window stays in its place                 |
| 5. The mark           | on the present style                                                                               |
| 6. Edges, low browser | the edges in the end-to-end test; at 420 px high the menu scrolls and stays 40 px from the bottom  |
| 7. The keyboard       | chosen with Space, focus back on the button; Escape and Tab after the last style close the menu    |
| 8. Every style        | see "Styles looked at"                                                                             |
| 9. Reload             | same style, no menu                                                                                |
