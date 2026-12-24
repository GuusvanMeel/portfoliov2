"use client";

import Image from "next/image";
import { messages } from "@/content/en";
import { useTheme } from "@/features/theme/ThemeProvider";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ThemeSwitcher.module.css";

export default function ThemeSwitcher() {
  const { setTheme } = useTheme();
  const { name, definition } = useThemeDefinition();
  const look = definition.themeSwitcher;

  return (
    <div>
      <p>
        {messages.apps.themeSwitcher.currentTheme} {definition.system.name}
      </p>

      <div className={styles.options}>
        {themeNames.map((themeName) => {
          const { system, icons } = themes[themeName];
          const chosen = themeName === name;

          return (
            <button
              key={themeName}
              type="button"
              aria-pressed={chosen}
              data-cy="theme-option"
              data-theme-option={themeName}
              className={`${styles.option} ${chosen ? look.optionActive : look.option}`}
              onClick={() => setTheme(themeName)}
            >
              <Image
                src={icons.files["start-button"]}
                alt=""
                width={32}
                height={32}
                unoptimized // the original pixels, not a resized copy
                draggable={false}
                data-cy="theme-logo"
                className={`${styles.logo} ${icons.className}`}
              />
              {system.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
