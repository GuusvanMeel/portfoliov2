# Implementation Plan: Games on the desktop

**Branch**: `Development` (no branch of its own) | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/013-desktop-games/spec.md`

## Summary

Three new windows in the existing window manager: `pinball`, `minesweeper` and `snake`. Pinball is the original program, built
again for the browser with a small patch; that was tried before this plan and works. The two small games are written for this
project. All three share one frame (buttons, pause, end), one store for rounds, and one place where finished rounds are
reported. The best results in the browser are the first receiver of those reports; a global leaderboard can be the second.

## Technical Context

- **Language and framework**: TypeScript 5 (strict), Next.js 16.5, React 19, Tailwind CSS 4, CSS modules. No new package.
- **Pinball**: C++ of `k4zmu2a/SpaceCadetPinball` (MIT, commit `cb9b7b8`) with a patch, built with Emscripten 4.0.18 on the
  computer of the maintainer. The result is committed in `public/pinball/`; the pipeline and Vercel do not build it.
- **Storage**: `localStorage`, one entry per game and level. No database change, no cookie.
- **Testing**: Vitest in Chromium (rules, pausing, best results, components, the real pinball program) and in Node (icons,
  configuration); Cypress (`games.cy.ts` and `pinball.cy.ts` new, `startMenu.cy.ts` changed); Lighthouse.
- **Platform**: desktop browsers.
- **Performance**: nothing of a game when the site opens; Pinball at most 3 MB and ready within 5 seconds at 10 Mbit/s; at least
  50 pictures per second.
- **Constraints**: every window fits between the bars at 1280 × 720; the keys of a game reach nothing else.
- **Scale**: 3 games, 32 styles, 3 icons.

Nothing is left to clarify; see [research.md](./research.md).

## Constitution Check

| Principle | Result                                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| I         | Each game is an icon and a window. A game does not know the window around it: it only hears whether it is active                                    |
| II        | The small games use classes that every definition already has. No component asks for the name of a style                                            |
| III       | Sizes and grids are in CSS modules of the components, looks in the definitions. The snake and its food are one SVG, without inline style            |
| IV        | Rules, rounds, pausing, results and the pinball program are in `features/`; components draw                                                         |
| V         | No data access. Only the exceptions of `proxy.ts` change                                                                                            |
| VI        | Windows are only drawn in the browser, and results are read when a game opens. Both renders stay equal                                              |
| VII       | All texts are in `content/en.ts`. The texts in the picture of Pinball are the original ones                                                         |
| VIII      | All games work with only the keyboard, and Tab always leaves them. Squares have names. Pinball cannot be used without seeing; the spec accepts that |
| IX        | Component and end-to-end tests are part of this spec; every new or changed end-to-end test is sabotaged                                             |
| X         | Names and imports follow the conventions                                                                                                            |
| XI        | No package. The built files of Pinball are in the repository, with the patch and the steps to make them again                                       |

No violations, before the research and after the design.

## Design

**Rounds** (`features/games/Round.ts`). A round is an object outside React, with one per window id. `useRound(windowId, active, create)`
finds or makes it, and the desktop drops the rounds of windows that no longer exist. So minimizing and changing the style need no
change in the window manager. Every game has its own kind of round. `render` in `appDefinitions.tsx` gets one more fact: whether the window is active.

**Pausing**. `useRound` pauses a running round when the window is no longer active, is taken off the page, or the page is hidden. A clock per round adds the time between pictures, at most 1 second at once.

**The frame** (`components/GameFrame`). A bar with "New game", "High scores", "Controls" and room for buttons of the game; the
game; a status line that also says how the round ended. Pause, results and controls are covers over the game, not new windows. The
list of best results opens by itself when the new result is on it.

**The window of Pinball** (`components/apps/PinballApp`) does not use that frame, by decision of the maintainer after the first version: only
the table, 800 × 555, and `PinballMenu` over it during a pause and at the end. Its colours are those of the table, in every style.

**Pinball** (`features/pinball/pinballTable.ts`). Makes one canvas and loads the program once per visit. `PinballApp` puts the canvas in
its window (600 × 416, shown at 800 × 555). It stops Tab and shortcuts before they reach the program. When the last ball is gone the
program calls back, and the round is reported, unless a cheat was used.

**Small games**. The rules are pure functions in `features/minesweeper/` and `features/snake/`, with the random numbers as an argument.
Minesweeper is a grid of buttons with one stop for Tab and the arrows inside it.

**Best results** (`features/games/bestResults.ts`). Signs up as a receiver; see [contracts/games.md](./contracts/games.md) and
[data-model.md](./data-model.md).

## Project Structure

### Documentation

```text
specs/013-desktop-games/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/games.md
└── checklists/requirements.md
```

### Source code

```text
tools/pinball/web.patch, build.sh, README.md        new: how public/pinball/ is made
public/pinball/pinball.js, .wasm, .data, LICENSE.txt new: the program, the original data, the MIT licence
public/icons/games/*.png                            new: three pictures, the same in every style
config/games.ts                                     new: Pinball online or not
features/games/types.ts, games.ts                   new: the fixed facts of each game
features/games/finishedRounds.ts, .test.ts          new: reporting and receiving
features/games/bestResults.ts, .test.ts             new: the five best per game and level
features/games/Round.ts, .test.ts                   new: states, pause and clock of every round
features/games/roundStore.ts, useRound.ts,
  useRoundsOfWindows.ts                             new: one round per window, and when it waits
features/games/formatResult.ts, .test.ts            new: a result as text
features/pinball/pinballTable.ts, PinballRound.ts   new: loading, canvas, sound, failure
features/minesweeper/field.ts, MinesweeperRound.ts  new: rules, and a round of it
features/snake/snake.ts, SnakeRound.ts              new: rules, and a round of it
components/GameFrame/                               new: buttons, status, covers, best results
components/apps/PinballApp/, MinesweeperApp/,
  SnakeApp/                                         new
components/Desktop/Desktop.tsx                      three icons, dropping rounds
components/WindowIcon/WindowIcon.tsx                the picture of a game
components/DraggableWindow/DraggableWindow.tsx      windows as wide as their content
features/windows/types.ts, appDefinitions.tsx       three kinds of windows; whether a window is active
content/en.ts                                       names, buttons, explanations
next.config.ts, proxy.ts, eslint.config.mjs         Pinball offline; no session for its files; no lint of built files
cypress/e2e/games.cy.ts, pinball.cy.ts              new
cypress/e2e/startMenu.cy.ts,
  components/Desktop/Desktop.test.tsx               changed: more icons that are no projects
docs/style-core.md, docs/backlog.md, README.md      updated
```

**Structure Decision**: the folders that exist, with four new features (`games`, `pinball`, `minesweeper`, `snake`) and a folder
`tools/` for what is only needed to build Pinball.

## Order of Work

**Part 1: Pinball and what the games share** — can be released on its own

1. **The program**: put the trial of the plan in `tools/pinball/`, build it, set how loud it is, commit the result with its licence.
2. **Shared parts**: games, finished rounds, best results, round store, pausing, the frame.
3. **Pinball**: loading, progress, failure, window, icon, sound button, offline switch.
4. **End-to-end tests** of part 1, each sabotaged.

**Part 2: the small games**

5. **Minesweeper**: rules, field, levels, keyboard.
6. **Snake**: rules, field, speed.
7. **End-to-end tests** of part 2, each sabotaged; all games in all 32 styles.

**Finish**: documents, the whole suite once, Lighthouse, one commit and push. When the maintainer wants Pinball online earlier,
part 1 gets its own commit; the spec allows two.

## Requirements and Tests

| Requirements                  | Vitest                                                        | Cypress                                                                         |
| ----------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| FR-001 to 004: icons, windows | desktop, frame                                                | every game opens and fits, in every style; order of the icons                   |
| FR-005 to 009: rounds, keys   | pausing, clock, store                                         | pause in every way, continue, close; Notepad next to Pinball; only the keyboard |
| FR-010 to 016: Pinball        | the real program: ready, points, pause, end, cheats, loudness | loads, launches, gives points; fails and tries again; nothing before opening    |
| FR-015: offline               | configuration for on and off; no icon                         | the switch is part of the build, so this is a second build in step 4, once      |
| FR-017 to 021: small games    | rules of Minesweeper and Snake                                | win, lose, levels, flags, turns                                                 |
| FR-022 to 025: best results   | order, limit, damaged, refused, two tabs                      | after reloading; nothing sent                                                   |
| FR-026 to 028: leaderboard    | a test receiver gets the rounds of all three games            | –                                                                               |
| FR-029 to 034: quality        | –                                                             | sabotage, Lighthouse                                                            |

## Risks

| Risk                                                           | What is done about it                                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| The owners object to the original files                        | One switch takes Pinball offline; the maintainer accepted the rest. A serious complaint also needs the files out of the history |
| Pinball takes keys or the mouse of the rest of the desktop     | It listens to its canvas only; tests type in Notepad and drag windows while it is loaded                                        |
| Another browser behaves differently; only Chromium was tried   | The maintainer plays one round in Firefox and, when possible, Safari, before the release                                        |
| The library for sound uses an old part of the browser          | It works in all current browsers. Without sound the game goes on                                                                |
| A slow computer in the pipeline makes Pinball tests unreliable | Tests play on with the fast-forward and wait for a state, never for a time                                                      |
| 480 squares with the shadows of a style draw slowly            | Only squares that change are drawn again; measured in the style with the most shadows                                           |
| Launching differs from the original by the longer plunger      | Only a ball that lies still notices it; the maintainer judges it (SC-004)                                                       |
| Nobody can build Pinball again later                           | The patch, the exact versions and the steps are in `tools/pinball/`                                                             |

## Complexity Tracking

No deviations.
