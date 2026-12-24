"use client";

import Image from "next/image";
import StartMenu from "@/components/StartMenu/StartMenu";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import type { AppType, MenuApp } from "@/features/windows/types";
import styles from "./Taskbar.module.css";

export type TaskbarWindow = {
  id: string;
  title: string;
  minimized: boolean;
  active: boolean;
  type: AppType;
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
  const { name, definition } = useThemeDefinition();

  return (
    <footer data-cy="taskbar" className={`${styles.taskbar} ${definition.taskbar.bar}`}>
      <StartMenu onOpenApp={onOpenApp} />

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
              <span className={styles.windowIcon}>
                {window.type !== "projects" ? (
                  <ThemeIcon name={window.type} />
                ) : window.iconSrc ? (
                  <Image
                    src={window.iconSrc}
                    alt=""
                    className={styles.windowIconImage}
                    draggable={false}
                    width={32}
                    height={32}
                  />
                ) : (
                  "▣"
                )}
              </span>

              <span className={styles.windowTitle}>
                {window.minimized ? `[${window.title}]` : window.title}
              </span>
            </button>

            <button
              type="button"
              aria-label={`${text.closeWindow} ${window.title}`}
              data-cy="taskbar-entry-close"
              className={styles.windowCloseButton}
              onClick={(event) => {
                event.stopPropagation();
                onCloseWindow(window.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className={`${styles.tray} ${definition.taskbar.tray}`}>
        <span>{name}</span>
      </div>
    </footer>
  );
}
