export const gameIds = ["pinball", "minesweeper", "snake"] as const;

/** The name of a game in the storage of visitors, and later in a leaderboard. It never changes. */
export type GameId = (typeof gameIds)[number];

export type GameFacts = {
  /** Names for storage as well, so these never change either. */
  levels: readonly string[];
  /** Which result is better. */
  better: "more" | "less";
  /** Points, or a time in milliseconds. */
  unit: "points" | "time";
  /** Goes up when a change makes new results impossible to compare with older ones. */
  rules: number;
};

/** A round that was played to its end. It holds nothing about the visitor. */
export type FinishedRound = {
  game: GameId;
  level: string;
  result: number;
  /** Without pauses. */
  playedMs: number;
  /** ISO date and time. */
  endedAt: string;
  rules: number;
};

export type RoundState = "loading" | "failed" | "ready" | "running" | "paused" | "finished";

export type RoundSnapshot<View> = {
  state: RoundState;
  /** Without pauses. While the round is running it follows once per second. */
  playedMs: number;
  /** Which round of this window it is. */
  number: number;
  /** What was reported at the end. Null when the round did not count. */
  finished: FinishedRound | null;
  view: View;
};
