import { Round } from "@/features/games/Round";
import type { FinishedRound } from "@/features/games/types";

export const finishedRound = (change: Partial<FinishedRound> = {}): FinishedRound => ({
  game: "snake",
  level: "normal",
  result: 10,
  playedMs: 5_000,
  endedAt: "2026-12-24T12:00:00.000Z",
  rules: 1,
  ...change,
});

/** A game without rules, to test what all games share. */
export class TestRound extends Round<object> {
  time = 0;

  constructor() {
    super("snake", {});
  }

  newGame() {
    this.prepare({});
    this.start();
  }

  end(result: number | "time" | null) {
    this.finish(result);
  }

  protected onTime(elapsed: number) {
    this.time += elapsed;
  }
}
