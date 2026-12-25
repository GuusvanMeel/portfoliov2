import { Round } from "@/features/games/Round";
import {
  createSnake,
  moveSnake,
  speedOf,
  turnSnake,
  type Direction,
  type Snake,
} from "@/features/snake/snake";

export class SnakeRound extends Round<{ snake: Snake }> {
  /** Time since the last step. */
  private waited = 0;

  constructor() {
    super("snake", { snake: createSnake(Math.random) });
  }

  newGame() {
    this.waited = 0;
    this.prepare({ snake: createSnake(Math.random) });
  }

  turn(direction: Direction) {
    const { state, view } = this.getSnapshot();
    if (state !== "ready" && state !== "running") return;

    this.show({ snake: turnSnake(view.snake, direction) });
    if (state === "ready") this.start();
  }

  protected onTime(elapsed: number) {
    this.waited += elapsed;

    let { snake } = this.getSnapshot().view;
    while (!snake.over && this.waited >= 1_000 / speedOf(snake.points)) {
      this.waited -= 1_000 / speedOf(snake.points);
      snake = moveSnake(snake, Math.random);
    }

    if (snake === this.getSnapshot().view.snake) return;
    this.show({ snake });
    if (snake.over) this.finish(snake.points);
  }
}
