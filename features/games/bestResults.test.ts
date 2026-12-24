import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { readBestResults, saveResult } from "@/features/games/bestResults";
import { reportRound } from "@/features/games/finishedRounds";
import { games } from "@/features/games/games";
import { finishedRound } from "@/features/games/gameTestHelpers";

const key = "best-results:snake:normal";
const results = () => readBestResults("snake", "normal").map(({ result }) => result);

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("best results", () => {
  test("are empty without results", () => expect(results()).toEqual([]));

  test("keep the five best, best first, from the report of a round", () => {
    [3, 9, 1, 7, 5, 8, 2].forEach((result) => reportRound(finishedRound({ result })));

    expect(results()).toEqual([9, 8, 7, 5, 3]);
    expect(JSON.parse(localStorage.getItem(key)!)).toHaveLength(5);
  });

  test("put the shortest time first in Minesweeper, for each level apart", () => {
    const save = (level: string, result: number) =>
      saveResult(finishedRound({ game: "minesweeper", level, result }));
    save("beginner", 9_000);
    save("beginner", 4_000);
    save("expert", 90_000);

    expect(readBestResults("minesweeper", "beginner").map((round) => round.result)).toEqual([
      4_000, 9_000,
    ]);
    expect(readBestResults("minesweeper", "expert")).toHaveLength(1);
    expect(readBestResults("minesweeper", "intermediate")).toEqual([]);
  });

  test("keep the oldest of equal results above, and drop the newest", () => {
    const days = [14, 11, 13, 10, 15, 12];
    days.forEach((day) => saveResult(finishedRound({ endedAt: `2026-12-${day}T10:00:00.000Z` })));

    expect(readBestResults("snake", "normal").map(({ endedAt }) => endedAt.slice(8, 10))).toEqual([
      "10",
      "11",
      "12",
      "13",
      "14",
    ]);
  });

  test("take over what another tab has added", () => {
    saveResult(finishedRound({ result: 3 }));
    localStorage.setItem(
      key,
      JSON.stringify([finishedRound({ result: 8 }), finishedRound({ result: 3 })]),
    );
    saveResult(finishedRound({ result: 5 }));

    expect(results()).toEqual([8, 5, 3]);
  });

  test.each([
    ["no JSON", "{oops"],
    ["something else", '{"a":1}'],
    ["null", "null"],
  ])("are empty when the stored text is %s, and work after that", (_, stored) => {
    localStorage.setItem(key, stored);
    expect(results()).toEqual([]);

    saveResult(finishedRound({ result: 4 }));
    expect(results()).toEqual([4]);
  });

  test("leave out what is no round of this game, this level and these rules", () => {
    const wrong = [
      null,
      7,
      finishedRound({ game: "pinball" }),
      finishedRound({ level: "expert" }),
      finishedRound({ rules: games.snake.rules + 1 }),
      finishedRound({ result: 0 }),
      finishedRound({ result: 1.5 }),
      { ...finishedRound(), result: "10" },
      finishedRound({ playedMs: -1 }),
      finishedRound({ endedAt: "yesterday" }),
    ];
    localStorage.setItem(key, JSON.stringify([...wrong, finishedRound({ result: 6 })]));

    expect(results()).toEqual([6]);
  });

  test("stay during the visit when the browser does not store, without an error", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("not allowed");
    });
    const store = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("not allowed");
    });
    saveResult(finishedRound({ result: 2 }));
    saveResult(finishedRound({ result: 6 }));
    expect(results()).toEqual([6, 2]);

    // When storing works again, nothing is lost.
    store.mockRestore();
    saveResult(finishedRound({ result: 4 }));
    vi.restoreAllMocks();
    expect(results()).toEqual([6, 4, 2]);
  });
});
