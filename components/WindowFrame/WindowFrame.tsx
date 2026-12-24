"use client";

import type { ReactNode } from "react";
import ThemeGlyph from "@/components/ThemeGlyph/ThemeGlyph";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./WindowFrame.module.css";

type WindowFrameProps = {
  title: string;
  children: ReactNode;
  /** Whether this is the window in front. */
  active?: boolean;
  icon?: ReactNode;
  onClose?: () => void;
  onMinimize?: () => void;
  windowId?: string;
  windowType?: string;
};

export default function WindowFrame({
  title,
  children,
  active = true,
  icon,
  onClose,
  onMinimize,
  windowId,
  windowType,
}: Readonly<WindowFrameProps>) {
  const { window: look, controls } = useThemeDefinition().definition;
  const inactiveButton = active ? "" : controls.windowButtonInactive;

  return (
    <div
      data-cy="window"
      data-window-id={windowId}
      data-window-type={windowType}
      data-active={active}
      className={`${styles.window} ${active ? look.frame : look.frameInactive}`}
    >
      <div
        className={`${styles.titleBar} ${active ? look.titleBar : look.titleBarInactive} window-title-bar`}
      >
        {icon}
        <span className={`${styles.title} ${active ? look.title : look.titleInactive}`}>
          {title}
        </span>

        {onMinimize && (
          <button
            aria-label={messages.desktop.minimizeWindow}
            data-cy="window-minimize"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onMinimize();
            }}
            className={`${styles.controlButton} ${controls.windowButton} ${inactiveButton}`}
          >
            <ThemeGlyph name="minimize" />
          </button>
        )}
        {/* Windows have a fixed size, so this one is only there for the look. */}
        {onMinimize && (
          <span
            aria-hidden="true"
            data-cy="window-maximize"
            className={`${styles.controlButton} ${controls.maximizeButton} ${inactiveButton}`}
          >
            <ThemeGlyph name="maximize" />
          </span>
        )}
        {onClose && (
          <button
            aria-label={messages.desktop.closeWindow}
            data-cy="window-close"
            type="button"
            onClick={onClose}
            className={`${styles.controlButton} ${controls.closeButton} ${inactiveButton}`}
          >
            <ThemeGlyph name="close" />
          </button>
        )}
      </div>

      <div
        data-cy="window-content"
        className={`${styles.content} ${look.content} ${controls.scrollbar}`}
      >
        {children}
      </div>
    </div>
  );
}
