"use client";

import StartMenu from "@/components/StartMenu/StartMenu";
import ThemeGlyph from "@/components/ThemeGlyph/ThemeGlyph";
import WindowIcon from "@/components/WindowIcon/WindowIcon";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import type { MenuApp, TaskbarApp } from "@/features/windows/types";
import styles from "./Taskbar.module.css";

export type TaskbarWindow = {
  id: string;
  title: string;
  minimized: boolean;
  active: boolean;
  type: TaskbarApp;
  /** The picture of a project. Apps get theirs from the theme. */
  iconSrc?: string;
};

type TaskbarProps = {
  windows: TaskbarWindow[];
  onWindowClick: (id: string) => void;
  onCloseWindow: (id: string) => void;
  onOpenApp: (app: MenuApp) => void;
};

const text = messages.taskbar;

export default function Taskbar({
  windows,
  onWindowClick,
  onCloseWindow,
  onOpenApp,
}: Readonly<TaskbarProps>) {
  const { definition } = useThemeDefinition();

  return (
    <footer
      data-cy="taskbar"
      className={`${styles.taskbar} ${styles[definition.taskbar.edge]} ${definition.taskbar.bar}`}
    >
      <StartMenu onOpenApp={onOpenApp} />
      <div aria-hidden="true" className={definition.taskbar.separator} />

      <div className={styles.windowList}>
        {windows.map((window) => (
          <div
            key={window.id}
            data-cy="taskbar-entry"
            data-window-id={window.id}
            data-active={window.active ? "true" : "false"}
            className={`${styles.windowItem} ${
              window.active
                ? definition.taskbar.windowButtonActive
                : definition.taskbar.windowButton
            }`}
          >
            <button
              type="button"
              onClick={() => onWindowClick(window.id)}
              className={styles.windowButton}
            >
              <WindowIcon type={window.type} iconSrc={window.iconSrc} />

              <span className={styles.windowTitle}>
                {window.minimized ? `[${window.title}]` : window.title}
              </span>
            </button>

            <button
              type="button"
              aria-label={`${text.closeWindow} ${window.title}`}
              data-cy="taskbar-entry-close"
              className={`${styles.windowCloseButton} ${definition.taskbar.windowCloseButton}`}
              onClick={(event) => {
                event.stopPropagation();
                onCloseWindow(window.id);
              }}
            >
              <ThemeGlyph name="taskbarClose" />
            </button>
          </div>
        ))}
      </div>

      <div data-cy="tray" className={`${styles.tray} ${definition.taskbar.tray}`}>
        <span>{definition.system.name}</span>
      </div>
    </footer>
  );
}
