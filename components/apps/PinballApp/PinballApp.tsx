"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import PinballMenu from "@/components/apps/PinballApp/PinballMenu";
import { messages } from "@/content/en";
import { useRound } from "@/features/games/useRound";
import { PinballRound } from "@/features/pinball/PinballRound";
import styles from "./PinballApp.module.css";

type PinballAppProps = Readonly<{ windowId: string; active: boolean }>;

const text = messages.apps.pinball;

/** The program would keep these keys from the browser. */
const isForBrowser = ({ key, ctrlKey, altKey, metaKey }: KeyboardEvent) =>
  key === "Tab" || /^F\d+$/.test(key) || ctrlKey || altKey || metaKey;

/** Only the table, as if the program runs in the window itself. The rest is in its menu. */
export default function PinballApp({ windowId, active }: PinballAppProps) {
  const { round, snapshot } = useRound(windowId, active, () => new PinballRound());
  const { state, view } = snapshot;
  const { canvas } = view;
  const table = useRef<HTMLDivElement>(null);
  const [knowsKeys, setKnowsKeys] = useState(false);
  const isRunning = state === "running";

  useLayoutEffect(() => {
    if (!canvas) return;

    table.current!.replaceChildren(canvas);
    return () => canvas.remove();
  }, [canvas]);

  useEffect(() => {
    if (active && isRunning) canvas?.focus();
  }, [active, isRunning, canvas]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") round.pause();
    if (event.key === "Escape" || isForBrowser(event)) event.stopPropagation();
    else setKnowsKeys(true);
  };

  return (
    <div
      role="group"
      aria-label={text.title}
      data-cy="game"
      data-game="pinball"
      data-state={state}
      className={styles.game}
    >
      {canvas && (
        <div
          ref={table}
          className={styles.table}
          inert={!isRunning}
          onKeyDownCapture={onKeyDown}
          onPointerDown={() => {
            // The program keeps the browser from giving the focus itself.
            canvas.focus();
            setKnowsKeys(true);
          }}
          onContextMenu={(event) => event.preventDefault()}
        />
      )}

      {isRunning && !knowsKeys && (
        <p className={styles.hint} data-cy="pinball-hint">
          {text.hint}
        </p>
      )}

      {(state === "paused" || state === "finished") && (
        <PinballMenu key={state} round={round} snapshot={snapshot} active={active} />
      )}

      {state === "loading" && (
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

      {state === "failed" && (
        <div
          className={`${styles.message} ${styles.choices}`}
          role="alert"
          data-cy="pinball-failed"
        >
          <p>{text.failed}</p>
          <button type="button" data-cy="game-try-again" onClick={() => round.tryAgain()}>
            {text.tryAgain}
          </button>
        </div>
      )}
    </div>
  );
}
