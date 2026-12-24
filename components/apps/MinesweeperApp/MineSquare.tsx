"use client";

import { memo } from "react";
import { messages } from "@/content/en";
import type { Square } from "@/features/minesweeper/field";
import styles from "./MinesweeperApp.module.css";

const text = messages.apps.minesweeper;

const flagPath = "M3 1h2v14H3zM5 1l9 4-9 4z";
const minePath =
  "M7 0h2v2.2a6 6 0 0 1 2.4 1L13 1.6 14.4 3l-1.6 1.6a6 6 0 0 1 1 2.4H16v2h-2.2a6 6 0 0 1-1 2.4l1.6 1.6-1.4 1.4-1.6-1.6a6 6 0 0 1-2.4 1V16H7v-2.2a6 6 0 0 1-2.4-1L3 14.4 1.6 13l1.6-1.6a6 6 0 0 1-1-2.4H0V7h2.2a6 6 0 0 1 1-2.4L1.6 3 3 1.6l1.6 1.6a6 6 0 0 1 2.4-1z";

function Picture({ path }: Readonly<{ path: string }>) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d={path} />
    </svg>
  );
}

function stateOf({ open, flag, mine, around }: Square) {
  if (!open) return flag ? "flag" : "closed";
  if (mine) return "mine";
  return around === 0 ? "empty" : "number";
}

type MineSquareProps = Readonly<{
  square: Square;
  index: number;
  row: number;
  column: number;
  /** Tab goes to one square of the field; the arrows go to the others. */
  isCurrent: boolean;
  closedLook: string;
}>;

/** One square. The field handles its clicks and keys, so only squares that change are drawn again. */
export default memo(function MineSquare({
  square,
  index,
  row,
  column,
  isCurrent,
  closedLook,
}: MineSquareProps) {
  const state = stateOf(square);

  return (
    <button
      type="button"
      tabIndex={isCurrent ? 0 : -1}
      data-cy="mine-square"
      data-square={index}
      data-square-state={state}
      data-game-field={isCurrent ? "" : undefined}
      aria-label={text.square(row, column, text.states[state](square.around))}
      className={`${styles.square} ${square.open ? styles.open : closedLook}`}
    >
      {state === "flag" && <Picture path={flagPath} />}
      {state === "mine" && <Picture path={minePath} />}
      {state === "number" && square.around}
    </button>
  );
});
