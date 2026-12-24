export type Square = {
  mine: boolean;
  open: boolean;
  flag: boolean;
  /** How many of the squares around it have a mine. */
  around: number;
};

export type Level = "beginner" | "intermediate" | "expert";

export type Field = {
  columns: number;
  rows: number;
  mines: number;
  /** Row by row. There are no mines before the first square is opened. */
  squares: readonly Square[];
  state: "new" | "playing" | "won" | "lost";
};

export const levelSizes: Record<Level, { columns: number; rows: number; mines: number }> = {
  beginner: { columns: 9, rows: 9, mines: 10 },
  intermediate: { columns: 16, rows: 16, mines: 40 },
  expert: { columns: 30, rows: 16, mines: 99 },
};

export function createField(level: Level): Field {
  const size = levelSizes[level];
  const square: Square = { mine: false, open: false, flag: false, around: 0 };

  return { ...size, squares: Array(size.columns * size.rows).fill(square), state: "new" };
}

export function squaresAround({ columns, rows }: Field, index: number) {
  const column = index % columns;
  const row = Math.floor(index / columns);

  return [-1, 0, 1]
    .flatMap((down) => [-1, 0, 1].map((right) => ({ x: column + right, y: row + down })))
    .filter(({ x, y }) => x >= 0 && x < columns && y >= 0 && y < rows)
    .map(({ x, y }) => y * columns + x)
    .filter((neighbour) => neighbour !== index);
}

/** `free`: the square that the visitor opened first, which never has a mine. */
function placeMines(field: Field, free: number, random: () => number): Field {
  const places = field.squares.map((_, index) => index).filter((index) => index !== free);
  const mines = new Set<number>();
  while (mines.size < field.mines) {
    mines.add(places.splice(Math.floor(random() * places.length), 1)[0]);
  }

  return {
    ...field,
    state: "playing",
    squares: field.squares.map((square, index) => ({
      ...square,
      mine: mines.has(index),
      around: squaresAround(field, index).filter((neighbour) => mines.has(neighbour)).length,
    })),
  };
}

export function openSquare(field: Field, index: number, random: () => number): Field {
  if (field.state === "won" || field.state === "lost") return field;
  if (field.squares[index].open || field.squares[index].flag) return field;

  const playing = field.state === "new" ? placeMines(field, index, random) : field;
  const squares = [...playing.squares];

  if (squares[index].mine) {
    return {
      ...playing,
      state: "lost",
      squares: squares.map((square) => (square.mine ? { ...square, open: true } : square)),
    };
  }

  // Without mines around it, everything around a square is safe as well.
  const toOpen = [index];
  while (toOpen.length > 0) {
    const next = toOpen.pop()!;
    if (squares[next].open || squares[next].flag) continue;
    squares[next] = { ...squares[next], open: true };
    if (squares[next].around === 0) toOpen.push(...squaresAround(playing, next));
  }

  const won = squares.every((square) => square.open || square.mine);
  return { ...playing, squares, state: won ? "won" : "playing" };
}

/** Sets a flag, or takes it away. */
export function toggleFlag(field: Field, index: number): Field {
  if (field.state === "won" || field.state === "lost" || field.squares[index].open) return field;

  return {
    ...field,
    squares: field.squares.map((square, place) =>
      place === index ? { ...square, flag: !square.flag } : square,
    ),
  };
}

/** Below zero when there are more flags than mines. */
export const minesLeft = ({ mines, squares }: Field) =>
  mines - squares.filter((square) => square.flag).length;
