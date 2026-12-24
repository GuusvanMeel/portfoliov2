export type Place = { x: number; y: number };
export type Direction = "up" | "down" | "left" | "right";

export type Snake = {
  /** The head first. */
  body: readonly Place[];
  /** Null until the visitor chooses one. */
  direction: Direction | null;
  /** Turns that were asked for but not made yet: one per step. */
  turns: readonly Direction[];
  /** Null when the field is full. */
  food: Place | null;
  points: number;
  over: boolean;
};

export const fieldSize = 20;
const mostTurns = 2;

const steps: Record<Direction, Place> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const opposite: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const isAt = (one: Place, two: Place) => one.x === two.x && one.y === two.y;

function placeFood(body: readonly Place[], random: () => number): Place | null {
  const taken = new Set(body.map(({ x, y }) => y * fieldSize + x));
  const free = Array.from({ length: fieldSize ** 2 }, (_, index) => index).filter(
    (index) => !taken.has(index),
  );
  if (free.length === 0) return null;

  const index = free[Math.floor(random() * free.length)];
  return { x: index % fieldSize, y: Math.floor(index / fieldSize) };
}

export function createSnake(random: () => number): Snake {
  const body = [10, 9, 8].map((x) => ({ x, y: 10 }));

  return {
    body,
    direction: null,
    turns: [],
    food: placeFood(body, random),
    points: 0,
    over: false,
  };
}

export function turnSnake(snake: Snake, wanted: Direction): Snake {
  // The snake lies still, so it can also leave the other way.
  if (!snake.direction) {
    const body = wanted === "left" ? snake.body.toReversed() : snake.body;
    return { ...snake, body, direction: wanted };
  }

  const last = snake.turns.at(-1) ?? snake.direction;
  if (wanted === last || wanted === opposite[last] || snake.turns.length === mostTurns) {
    return snake;
  }
  return { ...snake, turns: [...snake.turns, wanted] };
}

/** Moves one square. */
export function moveSnake(snake: Snake, random: () => number): Snake {
  if (!snake.direction || snake.over) return snake;

  const [direction = snake.direction, ...turns] = snake.turns;
  const head = {
    x: snake.body[0].x + steps[direction].x,
    y: snake.body[0].y + steps[direction].y,
  };
  const eats = snake.food !== null && isAt(head, snake.food);
  // The tail moves away in the same step, unless the snake grows.
  const rest = eats ? snake.body : snake.body.slice(0, -1);
  const hits =
    Math.min(head.x, head.y) < 0 ||
    Math.max(head.x, head.y) >= fieldSize ||
    rest.some((part) => isAt(part, head));
  if (hits) return { ...snake, direction, turns, over: true };

  const body = [head, ...rest];
  if (!eats) return { ...snake, body, direction, turns };

  const food = placeFood(body, random);
  return { body, direction, turns, food, points: snake.points + 1, over: food === null };
}

/** In squares per second. */
export const speedOf = (points: number) => Math.min(14, 6 + Math.floor(points / 5));
