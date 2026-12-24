import { reportRound } from "@/features/games/finishedRounds";
import { games } from "@/features/games/games";
import type { GameId, RoundSnapshot } from "@/features/games/types";

/** After a sleep of the computer the browser reports one very long step. It was not played. */
const longestStep = 1_000;

/**
 * The rounds of one window of a game. It lives outside the components, because a minimized window is
 * not drawn. A game adds its own rules and what it shows: `View`.
 */
export abstract class Round<View> {
  private readonly listeners = new Set<() => void>();
  private snapshot: RoundSnapshot<View>;
  private played = 0;
  private lastTime = 0;
  private frame = 0;
  private visitorIsHere = false;

  protected constructor(
    readonly game: GameId,
    view: View,
    state: "loading" | "ready" = "ready",
  ) {
    this.snapshot = { state, playedMs: 0, number: 1, finished: null, view };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly getSnapshot = () => this.snapshot;

  /** The visitor looks at this window. */
  enter() {
    this.visitorIsHere = true;
  }

  /** The visitor does something else, so the round waits. */
  leave() {
    this.visitorIsHere = false;
    this.pause();
  }

  pause() {
    if (this.snapshot.state !== "running") return;

    this.countTime();
    cancelAnimationFrame(this.frame);
    this.update({ state: "paused" });
    this.onPause?.();
  }

  continue() {
    if (this.snapshot.state === "paused") this.run();
  }

  /** The window is closed for good. */
  close() {
    this.pause();
    this.listeners.clear();
  }

  abstract newGame(): void;

  /** Time went by in a running round, in milliseconds. */
  protected onTime?(elapsed: number): void;
  protected onPause?(): void;
  protected onContinue?(): void;

  protected get level() {
    return games[this.game].levels[0];
  }

  protected update(change: Partial<RoundSnapshot<View>>) {
    this.snapshot = { ...this.snapshot, ...change, playedMs: this.played };
    this.listeners.forEach((listener) => listener());
  }

  protected show(view: Partial<View>) {
    this.update({ view: { ...this.snapshot.view, ...view } });
  }

  /** Puts a fresh round in the window. It starts with `start`. */
  protected prepare(view: Partial<View>) {
    cancelAnimationFrame(this.frame);
    this.played = 0;
    this.update({
      state: "ready",
      number: this.snapshot.number + 1,
      finished: null,
      view: { ...this.snapshot.view, ...view },
    });
  }

  protected start() {
    this.run();
    if (!this.visitorIsHere) this.pause();
  }

  /** `result`: null when the round does not count. "time": how long it took. */
  protected finish(result: number | "time" | null) {
    this.countTime();
    cancelAnimationFrame(this.frame);

    const playedMs = Math.max(1, Math.round(this.played));
    const value = result === "time" ? playedMs : result;
    const finished = value
      ? {
          game: this.game,
          level: this.level,
          result: value,
          playedMs,
          endedAt: new Date().toISOString(),
          rules: games[this.game].rules,
        }
      : null;

    if (finished) reportRound(finished);
    this.update({ state: "finished", finished });
  }

  private run() {
    this.lastTime = performance.now();
    this.update({ state: "running" });
    this.onContinue?.();
    this.frame = requestAnimationFrame(this.nextFrame);
  }

  private countTime() {
    const now = performance.now();
    const elapsed = Math.min(now - this.lastTime, longestStep);
    this.lastTime = now;
    this.played += elapsed;

    return elapsed;
  }

  private readonly nextFrame = () => {
    const secondsBefore = Math.floor(this.played / 1_000);
    const elapsed = this.countTime();
    this.onTime?.(elapsed);
    // The rules may have ended the round.
    if (this.snapshot.state !== "running") return;

    if (Math.floor(this.played / 1_000) !== secondsBefore) this.update({});
    this.frame = requestAnimationFrame(this.nextFrame);
  };
}
