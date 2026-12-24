import { describe, expect, test } from "vitest";
import {
  createSnake,
  fieldSize,
  moveSnake,
  speedOf,
  turnSnake,
  type Direction,
  type Place,
  type Snake,
} from "@/features/snake/snake";

const random = () => 0;
const start = createSnake(random);
const move = (snake: Snake, times = 1): Snake =>
  times === 0 ? snake : move(moveSnake(snake, random), times - 1);
const turn = (snake: Snake, ...directions: Direction[]) => directions.reduce(turnSnake, snake);
/** Every square of the field, one long line from the top left. */
const wholeField = Array.from({ length: fieldSize ** 2 }, (_, index): Place => {
  const y = Math.floor(index / fieldSize);
  const x = index % fieldSize;
  return { x: y % 2 === 0 ? x : fieldSize - 1 - x, y };
});

describe("snake", () => {
  test("lies still in the middle until it gets a direction", () => {
    expect(start.body).toEqual([
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ]);
    expect(move(start, 3)).toBe(start);
  });

  test.each([
    ["up", { x: 10, y: 9 }],
    ["down", { x: 10, y: 11 }],
    ["right", { x: 11, y: 10 }],
    ["left", { x: 7, y: 10 }],
  ] as const)("can start %s", (direction, head) => {
    const moved = move(turn(start, direction));
    expect(moved.body[0]).toEqual(head);
    expect(moved.body).toHaveLength(3);
    expect(moved.over).toBe(false);
  });

  test("ignores the opposite direction", () => {
    const right = turn(start, "right");
    expect(turn(right, "left")).toBe(right);
  });

  test("makes two quick turns one after another, and keeps at most two", () => {
    const quick = turn(start, "right", "up", "left", "down");
    expect(quick.turns).toEqual(["up", "left"]);

    const once = move(quick);
    expect(once.body[0]).toEqual({ x: 10, y: 9 });
    expect(move(once).body[0]).toEqual({ x: 9, y: 9 });
  });

  test("grows by one square and gets a point for food, and finds new food", () => {
    const eaten = move({ ...turn(start, "right"), food: { x: 11, y: 10 } });
    expect(eaten).toMatchObject({ points: 1, over: false, food: { x: 0, y: 0 } });
    expect(eaten.body).toHaveLength(4);
    expect(move(eaten).body).toHaveLength(4);
  });

  test("never gets food on itself, wherever the number points", () => {
    for (let part = 0; part < 1; part += 0.001) {
      const { body, food } = createSnake(() => part);
      expect(body).not.toContainEqual(food);
    }
  });

  test.each([
    ["right", 9],
    ["up", 10],
    ["down", 9],
    ["left", 8],
  ] as const)("ends at the wall: %s after %i steps", (direction, steps) => {
    const far = { ...turn(start, direction), food: null };
    expect(move(far, steps).over).toBe(false);
    expect(move(far, steps + 1).over).toBe(true);
    expect(move(far, steps + 1).body).toEqual(move(far, steps).body);
  });

  test("ends when it hits itself, but may follow its own tail", () => {
    const square = [
      { x: 5, y: 5 },
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 5, y: 6 },
    ];
    const circle: Snake = { ...start, body: square, direction: "left", turns: ["down"] };
    expect(move(circle).over).toBe(false);
    expect(move({ ...circle, body: [...square, { x: 4, y: 6 }] }).over).toBe(true);
  });

  test("is over when the field is full", () => {
    const [food, ...body] = wholeField;
    const full = move({ ...start, body, direction: "left", food, points: 396 });
    expect(full).toMatchObject({ over: true, food: null, points: 397 });
    expect(full.body).toHaveLength(400);
  });

  test.each([
    [0, 6],
    [4, 6],
    [5, 7],
    [39, 13],
    [40, 14],
    [300, 14],
  ])("with %i points makes %i steps per second", (points, speed) => {
    expect(speedOf(points)).toBe(speed);
  });
});
