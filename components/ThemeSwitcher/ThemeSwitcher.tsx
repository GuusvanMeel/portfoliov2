"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { messages } from "@/content/en";
import { themeGroups } from "@/features/theme/themeFamilies";
import { useTheme } from "@/features/theme/ThemeProvider";
import { themes } from "@/features/theme/themes";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ThemeSwitcher.module.css";

const text = messages.apps.themeSwitcher;

export default function ThemeSwitcher() {
  const { setTheme } = useTheme();
  const { name, definition } = useThemeDefinition();
  const chosenRef = useRef<HTMLButtonElement>(null);
  const look = definition.themeSwitcher;

  // The sizes of the letters differ between styles, so the chosen tile could move out of view.
  useEffect(() => {
    chosenRef.current?.scrollIntoView({ block: "nearest" });
  }, [name]);

  return (
    <div>
      <p>
        {text.currentTheme} {definition.system.name}
      </p>

      {themeGroups.map(({ family, names }) => (
        <section key={family} data-cy="theme-family" data-family={family} className={styles.group}>
          <h2 className={definition.project.label}>{text.families[family]}</h2>

          <div className={styles.options}>
            {names.map((themeName) => {
              const { system, icons } = themes[themeName];
              const chosen = themeName === name;

              return (
                <button
                  key={themeName}
                  ref={chosen ? chosenRef : undefined}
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
                  <span data-cy="theme-name">{system.name}</span>
                  <span className={styles.year}>{system.year}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
