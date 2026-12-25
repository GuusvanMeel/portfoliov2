import { expect, test, vi } from "vitest";
import { onRoundFinished, reportRound } from "@/features/games/finishedRounds";
import { finishedRound } from "@/features/games/gameTestHelpers";

test("every receiver gets every round, until it stops", () => {
  const [one, two] = [vi.fn(), vi.fn()];
  const stopOne = onRoundFinished(one);
  const stopTwo = onRoundFinished(two);
  const round = finishedRound();

  reportRound(round);
  stopOne();
  reportRound(round);
  stopTwo();
  reportRound(round);

  expect(one.mock.calls).toEqual([[round]]);
  expect(two.mock.calls).toEqual([[round], [round]]);
});

test("a receiver that throws does not stop the others or the game", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const receiver = vi.fn();
  const stops = [
    onRoundFinished(() => {
      throw new Error("broken");
    }),
    onRoundFinished(receiver),
  ];

  expect(() => reportRound(finishedRound())).not.toThrow();
  expect(receiver).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledTimes(1);

  stops.forEach((stop) => stop());
  log.mockRestore();
});
