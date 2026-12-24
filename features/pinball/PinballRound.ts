import { Round } from "@/features/games/Round";
import {
  loadTable,
  startRound,
  switchSound,
  type PinballTable,
} from "@/features/pinball/pinballTable";

type View = {
  /** How much is downloaded, from 0 to 1. */
  progress: number;
  /** Null until the program runs. */
  canvas: HTMLCanvasElement | null;
  points: number;
  cheated: boolean;
  soundIsOn: boolean;
};

export class PinballRound extends Round<View> {
  private table: PinballTable | null = null;
  private loading: AbortController | null = null;

  constructor() {
    super(
      "pinball",
      { progress: 0, canvas: null, points: 0, cheated: false, soundIsOn: true },
      "loading",
    );
  }

  enter() {
    super.enter();
    // Not before the window is on the screen: a table that is ready earlier would find nobody there.
    if (!this.loading) void this.load();
  }

  tryAgain() {
    this.update({ state: "loading" });
    this.show({ progress: 0 });
    void this.load();
  }

  newGame() {
    if (!this.table) return;

    this.prepare({ points: 0, cheated: false });
    startRound(this.table);
    this.start();
  }

  switchSound() {
    if (!this.table) return;

    switchSound(this.table, !this.table.soundIsOn);
    this.show({ soundIsOn: this.table.soundIsOn });
  }

  close() {
    super.close();
    this.loading?.abort();
    if (this.table) this.table.onRoundEnd = null;
  }

  protected onTime() {
    const points = this.table!.program._web_points();
    if (points !== this.getSnapshot().view.points) this.show({ points });
  }

  protected onPause() {
    this.table!.program._web_pause(1);
  }

  protected onContinue() {
    this.table!.program._web_pause(0);
  }

  private async load() {
    const loading = new AbortController();
    this.loading = loading;
    const { signal } = loading;

    try {
      const table = await loadTable(signal, (progress) => this.show({ progress }));
      if (signal.aborted) return;

      this.table = table;
      table.onRoundEnd = (points, cheated) => this.end(points, cheated);
      this.show({ canvas: table.canvas, soundIsOn: table.soundIsOn });
      this.newGame();
    } catch (error) {
      if (signal.aborted) return;

      loading.abort(); // the other files are of no use any more
      console.error(error);
      this.update({ state: "failed" });
    }
  }

  private end(points: number, cheated: boolean) {
    if (this.getSnapshot().state !== "running") return;

    this.onPause();
    this.show({ points, cheated });
    this.finish(cheated ? null : points);
  }
}
