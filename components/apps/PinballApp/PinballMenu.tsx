import { useEffect, useRef } from "react";
import BestResults from "@/components/GameFrame/BestResults";
import { messages } from "@/content/en";
import { formatPoints } from "@/features/games/formatResult";
import type { PinballRound } from "@/features/pinball/PinballRound";
import styles from "./PinballApp.module.css";

type PinballMenuProps = Readonly<{
  round: PinballRound;
  snapshot: ReturnType<PinballRound["getSnapshot"]>;
  /** Whether the window is in front, so the menu may take the focus. */
  active: boolean;
}>;

const text = messages.apps.pinball;
const shared = messages.games;

/** Lies over the table during a pause and after the last ball. The table itself has no buttons. */
export default function PinballMenu({ round, snapshot, active }: PinballMenuProps) {
  const { state, finished, view } = snapshot;
  const isOver = state === "finished";
  const firstButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (active) firstButton.current!.focus();
  }, [active]);

  return (
    <div
      role="group"
      aria-label={text.menuLabel}
      data-cy="game-menu"
      className={styles.menu}
      onKeyDown={(event) => {
        if (event.key === "Escape") round.continue();
      }}
    >
      <p className={styles.title} role="status" data-cy={isOver ? "game-over" : "game-paused"}>
        {isOver
          ? (view.cheated ? text.cheated : shared.ended)(formatPoints(view.points))
          : shared.paused}
      </p>

      <div className={styles.column}>
        <div className={styles.choices}>
          {!isOver && (
            <button
              ref={firstButton}
              type="button"
              data-cy="game-continue"
              onClick={() => round.continue()}
            >
              {shared.continue}
            </button>
          )}
          <button
            ref={isOver ? firstButton : undefined}
            type="button"
            data-cy="game-new"
            onClick={() => round.newGame()}
          >
            {shared.newGame}
          </button>
          <button type="button" data-cy="game-sound" onClick={() => round.switchSound()}>
            {view.soundIsOn ? text.soundOn : text.soundOff}
          </button>
        </div>

        <h2 className={styles.heading}>{shared.highScores}</h2>
        <BestResults game="pinball" level="normal" latest={finished} />
      </div>

      <div className={styles.column}>
        <h2 className={styles.heading}>{shared.controls}</h2>
        <dl className={styles.controls}>
          {text.controlKeys.map(({ keys, action }) => (
            <div key={keys}>
              <dt>{keys}</dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
