"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";
import Image from "next/image";
import ThemeGlyph from "@/components/ThemeGlyph/ThemeGlyph";
import { messages } from "@/content/en";
import { placeMenu } from "@/features/theme/placeMenu";
import type { ThemeGroup } from "@/features/theme/themeFamilies";
import { useTheme } from "@/features/theme/ThemeProvider";
import { themes } from "@/features/theme/themes";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ThemeMenu.module.css";

type ThemeMenuProps = {
  group: ThemeGroup;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onChosen: () => void;
  /** The browser window has another size, so the menu is not at its button any more. */
  onScreenChange: () => void;
};

/**
 * The styles of one kind. A popover, because the window would cut off a normal menu: the browser
 * draws it above everything, while it stays behind its button in the page.
 */
export default function ThemeMenu({
  group,
  buttonRef,
  onChosen,
  onScreenChange,
}: Readonly<ThemeMenuProps>) {
  const { setTheme } = useTheme();
  const { name: currentName, definition } = useThemeDefinition();
  const { startMenu, controls } = definition;
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const chosenRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const menu = menuRef.current!;
    const button = buttonRef.current!;
    const area = button.closest("[data-window-layer]") ?? document.documentElement;

    // Browsers from before 2024 do not have it. There the window may cut off the menu.
    menu.showPopover?.();

    const place = placeMenu(
      button.getBoundingClientRect(),
      menu.getBoundingClientRect(),
      area.getBoundingClientRect(),
    );
    menu.style.left = `${place.left}px`;
    menu.style.top = `${place.top}px`;
    menu.style.maxHeight = `${place.maxHeight}px`;

    // Not `scrollIntoView`, which may also scroll the window behind the menu.
    if (chosenRef.current) {
      const list = listRef.current!;
      const hidden =
        chosenRef.current.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom;
      list.scrollTop = Math.max(0, Math.ceil(hidden) + 4);
    }

    return () => menu.hidePopover?.();
  }, [buttonRef]);

  const closeOnResize = useEffectEvent(onScreenChange);
  useEffect(() => {
    const onResize = () => closeOnResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div
      ref={menuRef}
      popover="manual"
      role="group"
      aria-label={messages.apps.themeSwitcher.families[group.family]}
      data-cy="theme-menu"
      className={styles.menu}
    >
      <div className={`${styles.panel} ${startMenu.panel}`}>
        <div ref={listRef} className={`${styles.list} ${startMenu.list} ${controls.scrollbar}`}>
          {group.names.map((name) => {
            const { system, icons } = themes[name];
            const chosen = name === currentName;

            return (
              <button
                key={name}
                ref={chosen ? chosenRef : undefined}
                type="button"
                aria-pressed={chosen}
                data-cy="theme-option"
                data-theme-option={name}
                className={`${styles.option} ${startMenu.item}`}
                onClick={() => {
                  setTheme(name);
                  onChosen();
                }}
              >
                <span className={styles.mark}>{chosen && <ThemeGlyph name="check" />}</span>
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
      </div>
    </div>
  );
}
