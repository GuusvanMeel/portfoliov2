"use client";

import type { KeyboardEvent } from "react";
import GameFrame from "@/components/GameFrame/GameFrame";
import { messages } from "@/content/en";
import { formatPoints } from "@/features/games/formatResult";
import { useRound } from "@/features/games/useRound";
import { fieldSize, type Direction, type Place } from "@/features/snake/snake";
import { SnakeRound } from "@/features/snake/SnakeRound";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./SnakeApp.module.css";

type SnakeAppProps = Readonly<{ windowId: string; active: boolean }>;

const text = messages.apps.snake;

const directions = new Map<string, Direction>([
  ["arrowup", "up"],
  ["w", "up"],
  ["arrowdown", "down"],
  ["s", "down"],
  ["arrowleft", "left"],
  ["a", "left"],
  ["arrowright", "right"],
  ["d", "right"],
]);

/** The middle of a square. */
const middle = ({ x, y }: Place) => ({ x: x + 0.5, y: y + 0.5 });

export default function SnakeApp({ windowId, active }: SnakeAppProps) {
  const { controls } = useThemeDefinition().definition;
  const { round, snapshot } = useRound(windowId, active, () => new SnakeRound());
  const { snake } = snapshot.view;
  const [head] = snake.body.map(middle);
  const food = snake.food && middle(snake.food);
  const points = formatPoints(snake.points);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const direction = directions.get(event.key.toLowerCase());
    if (!direction) return;

    event.preventDefault(); // the arrows would scroll the window
    if (!event.repeat) round.turn(direction);
  };

  return (
    <GameFrame
      round={round}
      snapshot={snapshot}
      active={active}
      status={snapshot.state === "ready" ? text.start : points}
      ending={(snake.food ? messages.games.ended : text.fullField)(points)}
    >
      <div
        role="application"
        aria-label={text.fieldLabel}
        tabIndex={0}
        data-cy="snake-field"
        data-game-field=""
        data-length={snake.body.length}
        className={`${styles.field} ${controls.textField}`}
        onKeyDown={onKeyDown}
      >
        <svg viewBox={`0 0 ${fieldSize} ${fieldSize}`} aria-hidden="true" fill="currentColor">
          <polyline
            points={snake.body
              .map(middle)
              .map(({ x, y }) => `${x},${y}`)
              .join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle data-cy="snake-head" cx={head.x} cy={head.y} r="0.5" />
          {food && (
            // A ring, so it cannot be taken for a part of the snake without seeing colours.
            <circle
              data-cy="snake-food"
              cx={food.x}
              cy={food.y}
              r="0.33"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.22"
            />
          )}
        </svg>
      </div>
    </GameFrame>
  );
}
