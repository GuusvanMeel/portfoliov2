import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { onRoundFinished } from "@/features/games/finishedRounds";
import { TestRound } from "@/features/games/gameTestHelpers";
import { keepRoundsOf, roundOf } from "@/features/games/roundStore";

// The clock of the browser, moved by hand.
beforeEach(() =>
  vi.useFakeTimers({
    toFake: ["performance", "requestAnimationFrame", "cancelAnimationFrame", "Date"],
  }),
);
afterEach(() => vi.useRealTimers());

function startedRound() {
  const round = new TestRound();
  round.enter();
  round.newGame();
  return round;
}

describe("round", () => {
  test("counts the time while it runs, and stands still during a pause", () => {
    const round = startedRound();
    vi.advanceTimersByTime(2_000);
    round.pause();
    const { time } = round;
    vi.advanceTimersByTime(60_000);

    expect(round.getSnapshot()).toMatchObject({ state: "paused" });
    expect(round.time).toBe(time);
    expect(round.getSnapshot().playedMs).toBeCloseTo(2_000, -2);

    round.continue();
    vi.advanceTimersByTime(1_000);
    round.pause();
    expect(round.getSnapshot().playedMs).toBeCloseTo(3_000, -2);
  });

  test("counts at most 1 second for one step, for example after a sleep", () => {
    const round = startedRound();
    vi.spyOn(performance, "now").mockReturnValue(performance.now() + 3_600_000);
    round.pause();

    expect(round.getSnapshot().playedMs).toBeLessThanOrEqual(1_100);
    vi.restoreAllMocks();
  });

  test("waits at once when the visitor is somewhere else", () => {
    const round = new TestRound();
    round.newGame();
    expect(round.getSnapshot().state).toBe("paused");
  });

  test("tells what changed once per second", () => {
    const round = startedRound();
    const listener = vi.fn();
    round.subscribe(listener);
    vi.advanceTimersByTime(3_050);

    expect(listener).toHaveBeenCalledTimes(3);
  });

  test("reports a result once, with everything a leaderboard needs", () => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    vi.setSystemTime("2026-12-24T20:00:00.000Z");
    const round = startedRound();
    vi.advanceTimersByTime(1_500);
    round.end(12);
    stop();

    const [[report]] = receiver.mock.calls;
    expect(receiver).toHaveBeenCalledTimes(1);
    expect(report).toEqual({
      game: "snake",
      level: "normal",
      result: 12,
      playedMs: expect.any(Number),
      endedAt: "2026-12-24T20:00:01.500Z",
      rules: 1,
    });
    expect(report.playedMs).toBeCloseTo(1_500, -2);
    expect(round.getSnapshot()).toMatchObject({ state: "finished", finished: report });
  });

  test.each([0, null])("reports nothing for a result of %s", (result) => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    const round = startedRound();
    round.end(result);
    stop();

    expect(receiver).not.toHaveBeenCalled();
    expect(round.getSnapshot()).toMatchObject({ state: "finished", finished: null });
  });

  test("cannot go on after its end", () => {
    const round = startedRound();
    round.end(1);
    round.continue();
    round.pause();
    expect(round.getSnapshot().state).toBe("finished");
  });
});

describe("rounds of windows", () => {
  test("stay as long as their window, and end without a result", () => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    const round = roundOf("one", startedRound);
    const other = roundOf("two", startedRound);

    keepRoundsOf(["one", "something-else"]);
    expect(roundOf("one", startedRound)).toBe(round);
    expect(roundOf("two", startedRound)).not.toBe(other);

    const { time } = other;
    vi.advanceTimersByTime(1_000);
    expect(other.time).toBe(time);
    expect(receiver).not.toHaveBeenCalled();
    keepRoundsOf([]);
    stop();
  });
});
