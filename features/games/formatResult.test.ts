import { expect, test } from "vitest";
import { formatDate, formatResult } from "@/features/games/formatResult";
import { finishedRound } from "@/features/games/gameTestHelpers";

test.each([
  [1, "0.0 s"],
  [9_449, "9.4 s"],
  [59_940, "59.9 s"],
  [59_960, "1:00.0"],
  [125_300, "2:05.3"],
])("a time of %i ms is %s", (result, shown) => {
  expect(formatResult(finishedRound({ game: "minesweeper", result }))).toBe(shown);
});

test("points have a comma per thousand, and one point is no points", () => {
  expect(formatResult(finishedRound({ result: 1 }))).toBe("1 point");
  expect(formatResult(finishedRound({ result: 1_234_500 }))).toBe("1,234,500 points");
});

test("the date is written out", () => expect(formatDate(finishedRound())).toBe("24 Dec 2026"));
