"use client";

import Link from "next/link";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
import { messages } from "@/content/en";
import { useStartMenu } from "@/features/desktop/useStartMenu";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { menuApps } from "@/features/windows/appDefinitions";
import type { MenuApp } from "@/features/windows/types";
import styles from "./StartMenu.module.css";

type StartMenuProps = {
  onOpenApp: (app: MenuApp) => void;
};

const text = messages.taskbar;

/** The GuusOS button with its menu. The menu follows the button, so Tab goes from one to the other. */
export default function StartMenu({ onOpenApp }: Readonly<StartMenuProps>) {
  const { taskbar, startMenu } = useThemeDefinition().definition;
  const { open, areaRef, buttonRef, toggle, close, closeAndReturn } = useStartMenu();

  return (
    <div className={styles.startArea} ref={areaRef}>
      <button
        ref={buttonRef}
        type="button"
        data-cy="start-button"
        aria-expanded={open}
        className={`${styles.startButton} ${open ? taskbar.startButtonOpen : taskbar.startButton}`}
        onClick={toggle}
      >
        <ThemeIcon name="start-button" small />
        <span className={taskbar.startLabel}>{text.startButton}</span>
      </button>

      {open && (
        <div
          data-cy="start-menu"
          className={`${styles.startMenu} ${styles[taskbar.edge]} ${styles[`banner-${startMenu.bannerSide}`]} ${startMenu.panel}`}
        >
          {startMenu.bannerSide !== "none" && (
            <div aria-hidden="true" className={`${styles.banner} ${startMenu.banner}`}>
              {text.startButton}
            </div>
          )}

          <div className={`${styles.list} ${startMenu.list}`}>
            {menuApps.map((app) => (
              <button
                key={app}
                type="button"
                data-cy="start-menu-item"
                data-app={app}
                className={`${styles.startMenuItem} ${startMenu.item}`}
                onClick={() => {
                  onOpenApp(app);
                  closeAndReturn();
                }}
              >
                <ThemeIcon name={app} />
                {text.startMenu.apps[app]}
              </button>
            ))}

            <div aria-hidden="true" className={startMenu.separator} />

            <Link
              href="/admin"
              data-cy="start-menu-item"
              data-app="admin-login"
              className={`${styles.startMenuItem} ${startMenu.item}`}
              onClick={close}
            >
              <ThemeIcon name="admin-login" />
              {text.startMenu.adminLogin}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
