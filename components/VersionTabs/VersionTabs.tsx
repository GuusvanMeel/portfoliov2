"use client";

import { useId, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import ThemeGlyph from "@/components/ThemeGlyph/ThemeGlyph";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { useRowScroll } from "@/hooks/useRowScroll";
import styles from "./VersionTabs.module.css";

type VersionTabsProps = Readonly<{
  /** Name of the row for screen readers. */
  label: string;
  /** Two or more, newest first. */
  names: string[];
  chosen: number;
  onChoose: (index: number) => void;
  /** The content of the chosen version. */
  children: ReactNode;
}>;

/**
 * The versions of a project as the tabs of the current style, with the chosen version below them.
 * The arrow keys only move along the row; Enter, Space or a click chooses. So nothing of a version
 * is loaded while passing it.
 */
export default function VersionTabs({
  label,
  names,
  chosen,
  onChoose,
  children,
}: VersionTabsProps) {
  const { definition } = useThemeDefinition();
  const { barRef, rowRef, overflows, canGoBack, canGoForward, go, reveal } = useRowScroll(chosen);
  // The tab with the focus. The row is one stop for Tab: this tab, or else the chosen one.
  const [focused, setFocused] = useState<number | null>(null);
  const id = useId();
  const tabId = (index: number) => `${id}-tab-${index}`;
  const pageId = `${id}-page`;

  function handleFocus(index: number) {
    setFocused(index);
    reveal(index);
  }

  function handleBlur(event: FocusEvent) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
  }

  function handleArrowKeys(event: KeyboardEvent, index: number) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;

    event.preventDefault();
    document.getElementById(tabId(index + step))?.focus({ preventScroll: true });
  }

  const arrow = (direction: "back" | "forward", isAvailable: boolean) => (
    <button
      type="button"
      data-cy={`version-${direction}`}
      // Only for the mouse and touch: with the keyboard every tab can be reached already.
      aria-hidden="true"
      tabIndex={-1}
      disabled={!isAvailable}
      // Keeps the focus where it was.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => go(direction)}
      className={`${styles.arrow} ${definition.versions.arrow}`}
    >
      <ThemeGlyph name={direction === "back" ? "previous" : "next"} />
    </button>
  );

  return (
    <div className={styles.versions}>
      <div
        ref={barRef}
        data-cy="version-row"
        className={`${styles.bar} ${definition.versions.row}`}
      >
        <div ref={rowRef} className={styles.row}>
          <div role="tablist" aria-label={label} onBlur={handleBlur} className={styles.list}>
            {names.map((name, index) => (
              <button
                key={name}
                id={tabId(index)}
                type="button"
                role="tab"
                data-cy="version-tab"
                aria-selected={index === chosen}
                aria-controls={index === chosen ? pageId : undefined}
                tabIndex={index === (focused ?? chosen) ? 0 : -1}
                onClick={(event) => {
                  // Not every browser gives a clicked button the focus.
                  event.currentTarget.focus({ preventScroll: true });
                  onChoose(index);
                }}
                onFocus={() => handleFocus(index)}
                onKeyDown={(event) => handleArrowKeys(event, index)}
                className={`${styles.tab} ${
                  index === chosen ? definition.versions.tabChosen : definition.versions.tab
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {overflows && (
          <div className={styles.arrows}>
            {arrow("back", canGoBack)}
            {arrow("forward", canGoForward)}
          </div>
        )}
      </div>

      <div
        id={pageId}
        role="tabpanel"
        aria-labelledby={tabId(chosen)}
        className={`${styles.page} ${definition.versions.page}`}
      >
        {children}
      </div>
    </div>
  );
}
