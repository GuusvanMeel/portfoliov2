import { describe, expect, test } from "vitest";
import {
  createField,
  levelSizes,
  minesLeft,
  openSquare,
  squaresAround,
  toggleFlag,
  type Field,
  type Level,
} from "@/features/minesweeper/field";

const levels = Object.keys(levelSizes) as Level[];
/** The mines are the first ten squares: the whole first row and the start of the second. */
const first = () => 0;
const count = (field: Field, test: (square: Field["squares"][number]) => boolean) =>
  field.squares.filter(test).length;

/** The same numbers every time. */
function numbers(seed: number) {
  let value = seed;
  return () => (value = (value * 16_807) % 2_147_483_647) / 2_147_483_647;
}

describe.each([
  ["beginner", 9, 9, 10],
  ["intermediate", 16, 16, 40],
  ["expert", 30, 16, 99],
] as const)("%s", (level, columns, rows, mines) => {
  test("has its size and mines, and the first square never has one", () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const place = (seed * 37) % (columns * rows);
      const field = openSquare(createField(level), place, numbers(seed));

      expect(field.squares).toHaveLength(columns * rows);
      expect(field.squares[place]).toMatchObject({ mine: false, open: true });
      expect(count(field, (square) => square.mine)).toBe(mines);
      field.squares.forEach((square, index) => {
        const around = squaresAround(field, index).filter((next) => field.squares[next].mine);
        expect(square.around).toBe(around.length);
      });
    }
  });
});

describe("field", () => {
  test("knows the squares around a corner, an edge and the middle", () => {
    const field = createField("beginner");
    expect(squaresAround(field, 0)).toEqual([1, 9, 10]);
    expect(squaresAround(field, 17)).toEqual([7, 8, 16, 25, 26]);
    expect(squaresAround(field, 40)).toEqual([30, 31, 32, 39, 41, 48, 49, 50]);
  });

  test("is different every time", () => {
    const places = [1, 2, 3].map((seed) =>
      openSquare(createField("expert"), 0, numbers(seed)).squares.map((square) => square.mine),
    );
    expect(new Set(places.map(String)).size).toBe(3);
  });

  test("opens only the square itself when it has a number", () => {
    const field = openSquare(createField("beginner"), 10, first);
    expect(count(field, (square) => square.open)).toBe(1);
    expect(field).toMatchObject({ state: "playing" });
  });

  test("opens everything around an empty square up to the numbers, and is won then", () => {
    const field = openSquare(createField("beginner"), 80, first);
    expect(count(field, (square) => square.open)).toBe(71);
    expect(count(field, (square) => square.open && square.mine)).toBe(0);
    expect(field.state).toBe("won");
  });

  test("shows all mines and changes no more after a mine", () => {
    const playing = openSquare(createField("beginner"), 10, first);
    const lost = openSquare(playing, 3, first);

    expect(lost.state).toBe("lost");
    expect(count(lost, (square) => square.mine && square.open)).toBe(10);
    expect(openSquare(lost, 50, first)).toBe(lost);
    expect(toggleFlag(lost, 50)).toBe(lost);
  });

  test("does not open a square with a flag, also not from the side", () => {
    const flagged = toggleFlag(createField("beginner"), 40);
    expect(openSquare(flagged, 40, first)).toBe(flagged);

    const opened = openSquare(flagged, 80, first);
    expect(opened.squares[40]).toMatchObject({ open: false, flag: true });
    expect(opened.state).toBe("playing");
    expect(openSquare(toggleFlag(opened, 40), 40, first).state).toBe("won");
  });

  test("counts the mines that are left, also below zero", () => {
    let field = createField("beginner");
    for (let index = 0; index < 11; index += 1) field = toggleFlag(field, index);
    expect(minesLeft(field)).toBe(-1);
    expect(minesLeft(toggleFlag(field, 0))).toBe(0);
  });

  test("puts no flag on an open square", () => {
    const field = openSquare(createField("beginner"), 10, first);
    expect(toggleFlag(field, 10)).toBe(field);
  });

  test.each(levels)("can be won on %s", (level) => {
    let field = openSquare(createField(level), 0, numbers(5));
    field.squares.forEach((square, index) => {
      if (!square.mine) field = openSquare(field, index, numbers(1));
    });
    expect(field.state).toBe("won");
  });
});
