"use client";

import type { ReactNode, Ref } from "react";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./GameFrame.module.css";

type GameButtonProps = Readonly<{
  /** For tests. */
  name: string;
  disabled?: boolean;
  /** For a button that shows something: whether that is there now. */
  expanded?: boolean;
  /** For a button of a choice: whether it is chosen. */
  chosen?: boolean;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}>;

/** A button of a game, in the look of the style. */
export default function GameButton({
  name,
  disabled,
  expanded,
  chosen,
  onClick,
  ref,
  children,
}: GameButtonProps) {
  const { controls, themeSwitcher } = useThemeDefinition().definition;
  const choice = chosen ? themeSwitcher.kindOpen : themeSwitcher.kind;

  return (
    <button
      ref={ref}
      type="button"
      data-cy={`game-${name}`}
      disabled={disabled}
      aria-expanded={expanded}
      aria-pressed={chosen}
      className={`${styles.button} ${chosen === undefined ? controls.button : choice}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
