import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { onRoundFinished } from "@/features/games/finishedRounds";
import { games } from "@/features/games/games";
import { gameIds, type FinishedRound } from "@/features/games/types";
import { MinesweeperRound } from "@/features/minesweeper/MinesweeperRound";
import { PinballRound } from "@/features/pinball/PinballRound";
import { SnakeRound } from "@/features/snake/SnakeRound";

vi.mock("@/features/pinball/pinballTable", () => ({
  loadTable: async () => pinball,
  startRound: () => {},
  switchSound: () => {},
}));

/** Stands for the program: its own tests are with the pinball window. */
const pinball = {
  canvas: null,
  soundIsOn: true,
  onRoundEnd: null as ((points: number, cheated: boolean) => void) | null,
  program: { _web_points: () => 0, _web_pause: () => {} },
};

beforeEach(() => vi.spyOn(Math, "random").mockReturnValue(0.5277));
afterEach(() => vi.restoreAllMocks());

// SC-009: this is all that a leaderboard has to do.
test("one receiver gets the finished rounds of every game", async () => {
  const rounds: FinishedRound[] = [];
  const stop = onRoundFinished((round) => rounds.push(round));

  const table = new PinballRound();
  table.enter();
  await vi.waitFor(() => expect(table.getSnapshot().state).toBe("running"));
  pinball.onRoundEnd!(1_500, false);

  const mines = new MinesweeperRound();
  mines.enter();
  mines.open(0);
  mines.getSnapshot().view.field.squares.forEach(({ mine }, index) => !mine && mines.open(index));

  const snake = new SnakeRound();
  snake.enter();
  snake.turn("right");
  await vi.waitFor(() => expect(snake.getSnapshot().state).toBe("finished"), { timeout: 4_000 });
  stop();

  expect(rounds.map(({ game }) => game)).toEqual(gameIds);
  for (const round of rounds) {
    expect(Object.keys(round).toSorted()).toEqual([
      "endedAt",
      "game",
      "level",
      "playedMs",
      "result",
      "rules",
    ]);
    expect(games[round.game].levels).toContain(round.level);
    expect(round.rules).toBe(games[round.game].rules);
  }
});
