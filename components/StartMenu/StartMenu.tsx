"use client";

import Image from "next/image";
import Link from "next/link";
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
  const { definition } = useThemeDefinition();
  const { open, areaRef, buttonRef, toggle, close, closeAndReturn } = useStartMenu();

  return (
    <div className={styles.startArea} ref={areaRef}>
      <button
        ref={buttonRef}
        type="button"
        data-cy="start-button"
        aria-expanded={open}
        className={`${styles.startButton} ${definition.taskbar.startButton}`}
        onClick={toggle}
      >
        <Image src={definition.assets.taskbarLogo} width={16} height={16} alt="" />
        <span>{text.startButton}</span>
      </button>

      {open && (
        <div
          data-cy="start-menu"
          className={`${styles.startMenu} ${definition.taskbar.windowButton}`}
        >
          {menuApps.map((app) => (
            <button
              key={app}
              type="button"
              data-cy="start-menu-item"
              data-app={app}
              className={styles.startMenuItem}
              onClick={() => {
                onOpenApp(app);
                closeAndReturn();
              }}
            >
              {text.startMenu.apps[app]}
            </button>
          ))}

          <Link
            href="/admin"
            data-cy="start-menu-item"
            data-app="admin-login"
            className={styles.startMenuItem}
            onClick={close}
          >
            <Image src={definition.assets.loginIcon} alt="" width={32} height={32} />
            {text.startMenu.adminLogin}
          </Link>
        </div>
      )}
    </div>
  );
}
