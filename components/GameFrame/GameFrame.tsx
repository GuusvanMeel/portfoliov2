"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import BestResults, { isSameRound } from "@/components/GameFrame/BestResults";
import GameButton from "@/components/GameFrame/GameButton";
import { messages } from "@/content/en";
import { readBestResults } from "@/features/games/bestResults";
import { games } from "@/features/games/games";
import type { Round } from "@/features/games/Round";
import type { FinishedRound, RoundSnapshot } from "@/features/games/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./GameFrame.module.css";

type GameFrameProps = Readonly<{
  round: Round<unknown>;
  snapshot: RoundSnapshot<unknown>;
  /** Whether the window is in front, so the game may take the focus. */
  active: boolean;
  level?: string;
  /** Points, time or mines left. */
  status: ReactNode;
  /** What is said when the round has ended. */
  ending: string;
  /** Buttons of this game only. */
  buttons?: ReactNode;
  /** Hides the field during a pause, because looking at it would be an advantage. */
  hiddenDuringPause?: boolean;
  /** The field. The element that takes the keys has `data-game-field`. */
  children: ReactNode;
}>;

const text = messages.games;

const isOnList = (round: FinishedRound) =>
  readBestResults(round.game, round.level).some((best) => isSameRound(best, round));

/** What is the same in every game: the buttons, and what lies over the field. */
export default function GameFrame({
  round,
  snapshot,
  active,
  level = games[round.game].levels[0],
  status,
  ending,
  buttons,
  hiddenDuringPause = false,
  children,
}: GameFrameProps) {
  const { window: look, controls } = useThemeDefinition().definition;
  const { state, finished, number } = snapshot;
  const { title, controlKeys } = messages.apps[round.game];
  const field = useRef<HTMLDivElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const panelElement = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<"best" | "controls" | null>(null);

  // A result that is one of the best shows the list by itself.
  const [seen, setSeen] = useState(finished);
  if (seen !== finished) {
    setSeen(finished);
    setPanel(finished && isOnList(finished) ? "best" : null);
  }

  const cover = panel ?? (state === "paused" ? "pause" : null);

  // The visitor can always go on with the keyboard: with the game, or with what lies over it.
  useEffect(() => {
    if (!active) return;

    const target =
      cover === null
        ? field.current!.querySelector<HTMLElement>("[data-game-field]")
        : (panelElement.current ?? continueButton.current);
    target?.focus();
  }, [active, cover, number, state]);

  const toggle = (name: "best" | "controls") => {
    round.pause();
    setPanel(panel === name ? null : name);
  };
  const isPlayable = state !== "loading" && state !== "failed";

  return (
    <div
      data-cy="game"
      data-game={round.game}
      data-state={state}
      className={styles.frame}
      role="group"
      aria-label={title}
    >
      <div className={styles.bar}>
        <GameButton
          name="new"
          disabled={!isPlayable}
          onClick={() => {
            setPanel(null);
            round.newGame();
          }}
        >
          {text.newGame}
        </GameButton>
        <GameButton name="best" expanded={panel === "best"} onClick={() => toggle("best")}>
          {text.bestResults}
        </GameButton>
        <GameButton
          name="controls"
          expanded={panel === "controls"}
          onClick={() => toggle("controls")}
        >
          {text.controls}
        </GameButton>
        {buttons}
        <span className={styles.status}>
          {state !== "finished" && <span data-cy="game-status">{status}</span>}
          <span role="status" data-cy="game-over">
            {state === "finished" && ending}
          </span>
        </span>
      </div>

      <div className={styles.field}>
        <div ref={field} inert={cover !== null}>
          {children}
        </div>

        {cover === "pause" && (
          <div
            data-cy="game-paused"
            data-hides-field={hiddenDuringPause ? "" : undefined}
            className={`${styles.cover} ${hiddenDuringPause ? look.content : ""}`}
          >
            <div className={`${styles.box} ${look.content}`}>
              <p className={styles.heading}>{text.paused}</p>
              <GameButton name="continue" ref={continueButton} onClick={() => round.continue()}>
                {text.continue}
              </GameButton>
            </div>
          </div>
        )}

        {panel && (
          <div
            ref={panelElement}
            tabIndex={-1}
            role="group"
            aria-label={text[panel === "best" ? "bestResults" : "controls"]}
            data-cy={`game-${panel}-panel`}
            className={`${styles.panel} ${look.content} ${controls.scrollbar}`}
          >
            <p className={styles.heading}>
              {panel === "best" ? text.bestOf(title, text.levels[level]) : text.controlsOf(title)}
            </p>
            {panel === "best" ? (
              <BestResults game={round.game} level={level} latest={finished} />
            ) : (
              <dl className={styles.controls}>
                {controlKeys.map(({ keys, action }) => (
                  <div key={action} className="contents">
                    <dt>{keys}</dt>
                    <dd>{action}</dd>
                  </div>
                ))}
              </dl>
            )}
            <GameButton name="close-panel" onClick={() => setPanel(null)}>
              {text.closePanel}
            </GameButton>
          </div>
        )}
      </div>
    </div>
  );
}
