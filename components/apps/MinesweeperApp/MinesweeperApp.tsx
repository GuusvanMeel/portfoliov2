"use client";

import { useRef, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from "react";
import MineSquare from "@/components/apps/MinesweeperApp/MineSquare";
import GameButton from "@/components/GameFrame/GameButton";
import GameFrame from "@/components/GameFrame/GameFrame";
import { messages } from "@/content/en";
import { formatResult } from "@/features/games/formatResult";
import { useRound } from "@/features/games/useRound";
import { levelSizes, minesLeft, type Level } from "@/features/minesweeper/field";
import { MinesweeperRound } from "@/features/minesweeper/MinesweeperRound";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./MinesweeperApp.module.css";

type MinesweeperAppProps = Readonly<{ windowId: string; active: boolean }>;

const text = messages.apps.minesweeper;
const levels = Object.keys(levelSizes) as Level[];

const squareOf = ({ target }: SyntheticEvent) => {
  const square = (target as Element).closest<HTMLElement>("[data-square]");
  return square ? Number(square.dataset.square) : null;
};

export default function MinesweeperApp({ windowId, active }: MinesweeperAppProps) {
  const { controls } = useThemeDefinition().definition;
  const { round, snapshot } = useRound(windowId, active, () => new MinesweeperRound());
  const { field, level, current } = snapshot.view;
  const { columns, rows, squares } = field;
  const grid = useRef<HTMLDivElement>(null);

  const goTo = (index: number) => {
    round.goTo(index);
    grid.current!.querySelector<HTMLElement>(`[data-square="${index}"]`)!.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const column = current % columns;
    const row = Math.floor(current / columns);
    const next: Record<string, number> = {
      ArrowLeft: column > 0 ? current - 1 : current,
      ArrowRight: column < columns - 1 ? current + 1 : current,
      ArrowUp: row > 0 ? current - columns : current,
      ArrowDown: row < rows - 1 ? current + columns : current,
    };

    if (event.key in next) {
      event.preventDefault();
      goTo(next[event.key]);
    } else if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      if (!event.repeat) round.flag(current);
    } else if (event.repeat && event.key === "Enter") {
      // The key may still be down from "Continue" or from the icon on the desktop.
      event.preventDefault();
    }
  };

  const onClick = (event: MouseEvent) => {
    const index = squareOf(event);
    if (index === null) return;

    round.goTo(index);
    round.open(index);
  };

  const onContextMenu = (event: MouseEvent) => {
    event.preventDefault();
    const index = squareOf(event);
    if (index === null) return;

    goTo(index);
    round.flag(index);
  };

  return (
    <GameFrame
      round={round}
      snapshot={snapshot}
      active={active}
      level={level}
      status={text.status(minesLeft(field), Math.floor(snapshot.playedMs / 1_000))}
      ending={snapshot.finished ? text.won(formatResult(snapshot.finished)) : text.lost}
      hiddenDuringPause
      buttons={
        <span className={styles.levels}>
          {levels.map((name) => (
            <GameButton
              key={name}
              name={`level-${name}`}
              chosen={name === level}
              onClick={() => round.choose(name)}
            >
              {messages.games.levels[name]}
            </GameButton>
          ))}
        </span>
      }
    >
      <div
        ref={grid}
        role="group"
        aria-label={text.fieldLabel(columns, rows)}
        data-cy="minefield"
        data-level={level}
        className={`${styles.field} ${styles[level]}`}
        onKeyDown={onKeyDown}
        onClick={onClick}
        onContextMenu={onContextMenu}
      >
        {squares.map((square, index) => (
          <MineSquare
            key={index}
            square={square}
            index={index}
            row={Math.floor(index / columns) + 1}
            column={(index % columns) + 1}
            isCurrent={index === current}
            closedLook={controls.button}
          />
        ))}
      </div>
    </GameFrame>
  );
}
