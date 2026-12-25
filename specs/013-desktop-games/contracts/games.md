# Contract: games

What a game gives the site, and what it gets. A new game, and a later leaderboard, only need this page.

## Finished rounds (`features/games/finishedRounds.ts`)

```ts
type FinishedRound = {
  game: GameId;
  level: string;
  result: number;
  playedMs: number;
  endedAt: string;
  rules: number;
};

/** Called by a game, once per round that counts. */
function reportRound(round: FinishedRound): void;

/** Called by whoever wants the rounds. Returns how to stop. */
function onRoundFinished(receiver: (round: FinishedRound) => void): () => void;
```

- A receiver that throws does not stop the others or the game.
- A game never imports a receiver, and no receiver knows a game.
- **SC-009** is tested in `features/games/allGames.test.ts`: a test receiver gets the rounds of all three games.

## The frame around a small game (`components/GameFrame`)

Minesweeper and Snake use it. A game may draw its own window instead, as Pinball does: it then needs `useRound`, the list
(`BestResults`) and the names for tests below.

| Part           | Behaviour                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------- |
| "New game"     | always there, starts at once                                                                    |
| "High scores" | pauses a running round and shows the list in the window; again closes it                        |
| "Controls"     | the same, with the explanation                                                                  |
| Extra buttons  | of the game itself: the levels of Minesweeper                                     |
| Status line    | points, time or mines left                                                                      |
| Cover          | "Paused" with "Continue", which has the focus when the window is active                         |
| End            | the result in the status line; the list opens by itself, with the new result marked, when it is one of the best five |

For tests: `data-cy` = `game`, `game-new`, `game-best`, `game-controls`, `game-sound`, `game-level-<name>`, `game-status`, `game-over`,
`game-paused`, `game-continue`, `game-best-panel`, `game-controls-panel`, `game-close-panel`, `game-try-again`, `best-result`;
`data-game` and `data-state` are on `game`. The element that takes the keys has `data-game-field`.
The menu of Pinball is `game-menu`, with `game-continue`, `game-new` and `game-sound`; the line that explains the keys is `pinball-hint`.

## The pinball program (`public/pinball/`)

`pinball.js` is a module; its default export makes the program:

```ts
type PinballOptions = {
  canvas: HTMLCanvasElement;
  arguments: ["-sw"];
  preRun: ((program: PinballProgram) => void)[]; // names the canvas "#canvas" for the program
  wasmBinary: ArrayBuffer; // the site downloads both files itself, for the progress and to be able to stop
  getPreloadedPackage: () => ArrayBuffer;
  seed: number; // for the first round, which starts by itself
  onAbort: (reason: unknown) => void;
  onReady: () => void; // the first picture is drawn
  onRoundEnd: (points: number, cheated: boolean) => void;
};

type PinballProgram = {
  specialHTMLTargets: Record<string, HTMLElement>;
  _web_new_game(seed: number): void; // also switches cheats off
  _web_pause(paused: 0 | 1): void; // no steps, no pictures, no sound
  _web_sound(on: 0 | 1, volume: number): void; // volume 0 to 128
  _web_points(): number;
  _web_skip(milliseconds: number): void; // for tests: plays on without drawing
};
```

**Keys**: the program only hears its canvas. Tab and keys with Ctrl, Alt or Meta are stopped before they reach it.

## Pinball online or not (`config/games.ts`)

`export const pinballIsOnline = true;` — `false` removes the icon and makes every address under `/pinball/` not found.
