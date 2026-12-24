"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import GameButton from "@/components/GameFrame/GameButton";
import GameFrame from "@/components/GameFrame/GameFrame";
import { messages } from "@/content/en";
import { formatPoints } from "@/features/games/formatResult";
import { useRound } from "@/features/games/useRound";
import { PinballRound } from "@/features/pinball/PinballRound";
import styles from "./PinballApp.module.css";

type PinballAppProps = Readonly<{ windowId: string; active: boolean }>;

const text = messages.apps.pinball;

/** The program would keep these keys from the browser. */
const isForBrowser = ({ key, ctrlKey, altKey, metaKey }: KeyboardEvent) =>
  key === "Tab" || /^F\d+$/.test(key) || ctrlKey || altKey || metaKey;

export default function PinballApp({ windowId, active }: PinballAppProps) {
  const { round, snapshot } = useRound(windowId, active, () => new PinballRound());
  const { state, view } = snapshot;
  const { canvas } = view;
  const table = useRef<HTMLDivElement>(null);

  // In time for the frame around it, which gives the table the focus.
  useLayoutEffect(() => {
    if (!canvas) return;

    table.current!.replaceChildren(canvas);
    return () => canvas.remove();
  }, [canvas]);

  return (
    <GameFrame
      round={round}
      snapshot={snapshot}
      active={active}
      status={canvas && formatPoints(view.points)}
      ending={(view.cheated ? text.cheated : messages.games.ended)(formatPoints(view.points))}
      buttons={
        <GameButton name="sound" disabled={!canvas} onClick={() => round.switchSound()}>
          {view.soundIsOn ? text.soundOn : text.soundOff}
        </GameButton>
      }
    >
      {canvas ? (
        <div
          ref={table}
          className={styles.table}
          onKeyDownCapture={(event) => {
            if (isForBrowser(event)) event.stopPropagation();
          }}
          // The program keeps the browser from giving the focus itself.
          onPointerDown={() => canvas.focus()}
          onContextMenu={(event) => event.preventDefault()}
        />
      ) : (
        <div className={styles.table}>
          {state === "failed" ? (
            <div className={styles.message} role="alert" data-cy="pinball-failed">
              <p>{text.failed}</p>
              <GameButton name="try-again" onClick={() => round.tryAgain()}>
                {text.tryAgain}
              </GameButton>
            </div>
          ) : (
            <div className={styles.message}>
              <label htmlFor={`${windowId}-progress`}>{text.loading}</label>
              <progress
                id={`${windowId}-progress`}
                data-cy="pinball-progress"
                className={styles.progress}
                value={view.progress}
              />
            </div>
          )}
        </div>
      )}
    </GameFrame>
  );
}
