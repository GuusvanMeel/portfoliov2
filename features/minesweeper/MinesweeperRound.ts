import { Round } from "@/features/games/Round";
import {
  createField,
  openSquare,
  toggleFlag,
  type Field,
  type Level,
} from "@/features/minesweeper/field";

type View = {
  level: Level;
  field: Field;
  /** The square that the keyboard is on. */
  current: number;
};

export class MinesweeperRound extends Round<View> {
  constructor() {
    super("minesweeper", { level: "beginner", field: createField("beginner"), current: 0 });
  }

  protected get level() {
    return this.getSnapshot().view.level;
  }

  newGame() {
    this.choose(this.level);
  }

  /** Every choice of a level is a new game. */
  choose(level: Level) {
    const field = createField(level);
    const { current } = this.getSnapshot().view;
    this.prepare({ level, field, current: current < field.squares.length ? current : 0 });
  }

  goTo(index: number) {
    this.show({ current: index });
  }

  open(index: number) {
    if (!this.canPlay()) return;

    const before = this.getSnapshot().view.field;
    const field = openSquare(before, index, Math.random);
    if (field === before) return;

    if (before.state === "new") this.start();
    this.show({ field });
    if (field.state === "won") this.finish("time");
    if (field.state === "lost") this.finish(null);
  }

  flag(index: number) {
    if (this.canPlay()) this.show({ field: toggleFlag(this.getSnapshot().view.field, index) });
  }

  private canPlay() {
    return ["ready", "running"].includes(this.getSnapshot().state);
  }
}
