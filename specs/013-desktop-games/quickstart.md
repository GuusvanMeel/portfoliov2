# Quickstart: Games on the desktop

**Before**: `npm run build:test`, then `npm run start:test`, and open <http://localhost:3000> at 1280 × 720 with the sound on.

1. After `Notepad.exe` come `Space Cadet.exe`, `Minesweeper.exe` and `Snake.exe`; `DO NOT PRESS.exe` is the last one.
2. The network tab has nothing from `/pinball/`. Open `Space Cadet.exe`: progress, then the table. At most 3 MB.
3. Hold the space bar and let go; play with `Z` and `/`, with the arrows, and with the mouse buttons. Press `Esc`, and switch the sound off and on.
4. During the round: click another window, minimize, go to another browser tab, and choose another style in the theme switcher. Every time the game shows "Paused" and goes on after "Continue".
5. Open Notepad next to Pinball and type `zx / test`: all of it appears.
6. Play Pinball to the end: the points are in "High scores". Reload: still there. Type `gmax` before the first ball and play to the end: not in the list.
7. Close Pinball during a round and open it again: a new round, and no download.
8. Block `/pinball/*` in the developer tools, reload and open Pinball: a message and "Try again". Allow it and try again: it works.
9. Minesweeper: win Beginner with the mouse, then with only the keyboard. Expert fits on the screen. During a pause the field is covered.
10. Snake: eat, turn twice quickly, hit a wall. The points are in the list.
11. Look at the three games in Windows 1.0, Windows 98, Mac OS 8, macOS Big Sur, Ubuntu 24.04 and Amiga.
12. Set `pinballIsOnline` to `false` and build: no icon, `/pinball/pinball.js` is not found, the other games work.

**Tests**: `npx vitest run --browser.headless features/games features/pinball features/minesweeper features/snake`, and
`npx cypress run --spec "cypress/e2e/games.cy.ts,cypress/e2e/pinball.cy.ts"` against the server above.

**Build Pinball again** (only after a change of the patch): see `tools/pinball/README.md`.
