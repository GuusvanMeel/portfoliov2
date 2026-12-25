# Verification: Games on the desktop

Date: 2026-12-25. Local, production build, test database.

## Checks

| Check                                      | Result                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Types, ESLint, Prettier                    | pass                                                                                       |
| Vitest, complete                           | 1193 of 1193 pass |
| Production build                           | pass                                                                                       |
| Cypress, complete, on the production build | 170 of 171 pass in the complete run; the last one after a change of the test (see below) |
| Lighthouse                                 | no score lower (see below) |
| CI pipeline                                | first version (a00adc3): run 51688652804 is green |

Found by these checks, and corrected:

- The table of Pinball could be ready before its window was on the page, right after a reload. The round then began paused. Loading now
  starts when the window is there; `PinballRound.test.ts` guards it.
- After a pause, the keyboard went back to the first square of Minesweeper. The round now remembers the square.
- `docs/style-core.md` named parts twice.

The one failure of the complete Cypress run was in `easterEgg.cy.ts`: that test puts the theme switcher at the bottom left, and with three
more icons DO NOT PRESS is there now. The test puts the window somewhere else, and its file ran again: 7 of 7 pass. Nothing of the site
changed after the complete run.

End-to-end files must not run side by side: each one empties and fills the same test database, so for a moment there are twice as many
projects, and the icons after them are somewhere else.

## Sabotage

Builds with faults on purpose; all undone, and the files compared with a checksum.

| Test                                       | Broken on purpose                                                                  | Failure                                          |
| ------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| Games: open and fit in every style         | A: Pinball 60 px higher                                                            | bottom at 707.5 instead of at most 680           |
| Games: wait, and go on with Continue       | A: no pause when the visitor leaves                                                | `running` instead of `paused`                    |
| Games: another style and closing           | A: no pause when the visitor leaves. B: rounds stay when the window is closed      | `running`, not `paused`; `paused`, not `ready`   |
| Minesweeper: won with the mouse            | A: the right button places no flag. B: results are not stored                      | a mine was hit; no result after the reload       |
| Minesweeper: keyboard                      | B: `F` only as a capital                                                           | `closed` instead of `flag`                       |
| Snake: keyboard                            | B: results are not stored                                                          | no result after the reload                       |
| Pinball: download, play, result            | A: data asked when the desktop opens. B: results not stored. D: end not passed on  | 4 requests; no result; `running`, not `finished` |
| Pinball: mouse                             | B: the menu of the browser is not stopped                                          | the event is not stopped                         |
| Pinball: fail and try again                | C: "Try again" does not load                                                       | `loading` instead of `running`                   |
| Pinball: keys, pause, one download         | A: no pause when the visitor leaves. C: the table is not kept                      | `running`, not `paused`; 2 downloads             |
| Easter egg: every style                    | GEOS without a Notepad picture                                                     | picture of `geos notepad` is empty               |
| Start menu: icons on the desktop           | A: the games in another order                                                      | Snake before Minesweeper and Pinball             |

**Pinball offline** (build with `pinballIsOnline = false`): no icon, all four addresses under `/pinball/` give 404, Minesweeper and
Snake open, and stored results of Pinball stay.

## Measured

| Criterion                             | Result                                                                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| SC-001: every game in all 32 styles   | all fit at 1280 × 720, without scrollbars; the lowest window ends at 669 of 680                                      |
| SC-002: 10 Mbit/s, empty cache        | ready after 2.4 s (twice); 2.48 MB; only `pinball.data` is not compressed|
| SC-003: five other windows open       | 60 pictures per second, measured for 15 s in Chromium without a screen                                               |
| SC-005: ways to leave a game          | another window, minimizing, another tab and another style, in the end-to-end tests; the clock in `Round.test.ts`     |
| SC-006: only a keyboard               | all three games, in end-to-end and component tests                                                                   |
| SC-007: nothing of Pinball at first   | no request under `/pinball/` before it opens                                                                         |
| SC-008: nothing sent                  | no request with a result, and none that is no GET                                                                    |
| SC-009: one receiver for all games    | `features/games/allGames.test.ts`                                                                                    |
| Sound                                 | loudest 0.1 s while playing with several sounds at once: -19 dB, like the error sounds (-19 to -21 dB)               |

## Styles looked at

Minesweeper and Snake in all 32 styles. Pinball, its pause and its list of best results in `Win1`, `Win95`, `WinXP`, `macSystem1`, `macBigSur`,
`ubuntu2404`, `amiga`, `geos` and `nextStep`; in the other styles only its size was measured.

## Lighthouse before and after

Median of three runs: performance / accessibility / best practices / SEO. The scores before are those after spec 012; the site did not
change in between.

| Page     | Before, local        | After, local |
| -------- | -------------------- | ------------ |
| `/`      | 98 / 100 / 96 / 100  | 100 / 100 / 96 / 100 |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/admin` | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69 |

## Space Cadet without buttons (2026-12-25)

After the maintainer saw the first version: the window shows only the table, the rest is in a menu under `Esc`, and the lists are called
"High scores". What is above about the look and the size of Pinball is about the first version.

| Check                                   | Result                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Types, ESLint, Prettier, build          | pass                                                                                             |
| Vitest, complete                        | 1195 of 1195 pass                                                                                |
| Cypress: `pinball.cy.ts`, `games.cy.ts` | 10 of 10 pass; the other files do not use what changed, and run in the pipeline                  |
| All 32 styles at 1280 × 720             | no scrollbars; the lowest window ends at 648 of 680                                              |
| Looked at                               | table and menu in `WinXP`, `Win1`, `macBigSur` and `amiga`                                       |

Sabotage, one build with three faults, undone and compared with a checksum:

| Test                                      | Broken on purpose              | Failure                         |
| ----------------------------------------- | ------------------------------ | ------------------------------- |
| Pinball: download, play, result           | `Esc` does not pause           | `running` instead of `paused`   |
| Pinball: keys, pause, one download        | `Esc` does not pause           | `running` instead of `paused`   |
| Pinball: fail and try again               | another text                   | "Error 503." instead of the text |
| Games: another style and closing          | no text in an empty list       | the text is not there           |
| Minesweeper: won with the mouse           | no text in an empty list       | the text is not there           |

## Not checked

- **SC-004**: whether ball, flippers and sounds feel like the original. The maintainer plays a round and judges it.
- **Firefox and Safari**: everything ran in Chromium. The maintainer plays one round in Firefox, and in Safari when possible.
