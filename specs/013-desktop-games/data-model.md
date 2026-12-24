# Data Model: Games on the desktop

No database change.

## Game (fixed)

| Field    | Meaning                                                 | Pinball   | Minesweeper                          | Snake    |
| -------- | ------------------------------------------------------- | --------- | ------------------------------------ | -------- |
| `id`     | name for storage, never changes                         | `pinball` | `minesweeper`                        | `snake`  |
| `levels` | names for storage, never change                         | `normal`  | `beginner`, `intermediate`, `expert` | `normal` |
| `better` | which result is better                                  | `more`    | `less`                               | `more`   |
| `unit`   | what a result is                                        | points    | milliseconds                         | points   |
| `rules`  | version of the rules; up when results no longer compare | 1         | 1                                    | 1        |

Titles are in `content/en.ts`.

## Finished round

| Field      | Type                | Rule                                 |
| ---------- | ------------------- | ------------------------------------ |
| `game`     | `id` of a game      |                                      |
| `level`    | level of that game  |                                      |
| `result`   | whole number        | above 0                              |
| `playedMs` | whole number        | without pauses                       |
| `endedAt`  | date and time (ISO) |                                      |
| `rules`    | whole number        | the version at the time of the round |

Reported only when the round was played to the end (FR-023). Pinball with a cheat code and rounds with 0 points are not reported.

## Best results

At most five finished rounds per game and level, in `localStorage` under `best-results:<game>:<level>`.

- **Order**: best first; with equal results the oldest first.
- **Reading**: leaves out what is no finished round of this game and level, or has other rules. Never throws.
- **Writing**: reads first, adds, sorts, keeps five. When storing is refused, the list stays for the visit.

## Round (during the visit)

One per window id, dropped when the window is closed.

```text
ready ──start──▶ running ──end──▶ finished
                 │     ▲
        window left   Continue
                 ▼     │
                 paused
"New game" from every state ──▶ ready
```

| Game        | Starts with                        | Ends with                                |
| ----------- | ---------------------------------- | ---------------------------------------- |
| Pinball     | the table is loaded, or "New game" | the last ball is gone                    |
| Minesweeper | the first square is opened         | won: all safe squares open; lost: a mine |
| Snake       | the first direction                | a wall, itself, or a full field          |

Pinball has two states before that: `loading` (with progress from 0 to 1) and `failed`.

### Minesweeper

`level`, `field` (columns, rows, mines, `squares` with mine, open, flag and the number of mines around, and whether it is won or lost)
and `current`, the square that the keyboard is on. The mines are placed at the first opened square,
never on it.

| Level        | Columns × rows | Mines |
| ------------ | -------------- | ----- |
| beginner     | 9 × 9          | 10    |
| intermediate | 16 × 16        | 40    |
| expert       | 30 × 16        | 99    |

### Snake

`body` (squares, head first), `direction`, `turns` (at most two waiting), `food`, `points`. Field of 20 × 20. Starts with three
squares in the middle. Squares per second: 6, plus 1 per 5 points, at most 14.

## Window (existing)

`type` gets `pinball`, `minesweeper` and `snake`: one window each, with an entry in the bar.
