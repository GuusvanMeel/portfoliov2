"use client";

import { useState } from "react";
import Image from "next/image";
import ThemeMenu from "@/components/ThemeSwitcher/ThemeMenu";
import { messages } from "@/content/en";
import { themeGroups, type ThemeGroup } from "@/features/theme/themeFamilies";
import type { ThemeFamily } from "@/features/theme/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { useMenu } from "@/hooks/useMenu";
import styles from "./ThemeSwitcher.module.css";

const text = messages.apps.themeSwitcher;

type KindProps = {
  group: ThemeGroup;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** A kind of systems: its button, directly followed by the menu with its styles. */
function Kind({ group, open, onOpenChange }: Readonly<KindProps>) {
  const look = useThemeDefinition().definition.themeSwitcher;
  const { areaRef, buttonRef, onBlur, toggle, close, closeAndReturn } = useMenu({
    open,
    onOpenChange,
  });

  return (
    <div ref={areaRef} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        data-cy="theme-kind"
        data-kind={group.family}
        className={`${styles.kind} ${open ? look.kindOpen : look.kind}`}
        onClick={toggle}
      >
        <Image
          src={group.logo}
          alt=""
          width={36}
          height={36}
          unoptimized // a small file already
          loading="eager"
          draggable={false}
          data-cy="kind-logo"
          className={styles.logo}
        />
        <span data-cy="kind-name">{text.families[group.family]}</span>
      </button>

      {open && (
        <ThemeMenu
          group={group}
          buttonRef={buttonRef}
          onChosen={closeAndReturn}
          onScreenChange={close}
        />
      )}
    </div>
  );
}

export default function ThemeSwitcher() {
  const { definition } = useThemeDefinition();
  // One value, so there is never more than one menu.
  const [openKind, setOpenKind] = useState<ThemeFamily | null>(null);

  return (
    <div>
      <p>
        {text.currentTheme} {definition.system.name}
      </p>

      <div className={styles.kinds}>
        {themeGroups.map((group) => (
          <Kind
            key={group.family}
            group={group}
            open={openKind === group.family}
            onOpenChange={(open) => setOpenKind(open ? group.family : null)}
          />
        ))}
      </div>
    </div>
  );
}
