"use client";

import type { Ref } from "react";
import Image from "next/image";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
import type { ThemeIconName } from "@/features/theme/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./DesktopIcon.module.css";

type DesktopIconProps = {
  id: string;
  label: string;
  /** Empty for a project without a picture. */
  iconSrc?: string;
  /** The icon of the theme that is shown without a picture. */
  themeIcon?: ThemeIconName;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpen: () => void;
  /** The visitor points at the icon or reaches it with the keyboard, so it may be opened soon. */
  onApproach?: () => void;
  ref?: Ref<HTMLButtonElement>;
};

export default function DesktopIcon({
  id,
  label,
  iconSrc,
  themeIcon = "project",
  selected,
  onSelect,
  onOpen,
  onApproach,
  ref,
}: Readonly<DesktopIconProps>) {
  const { desktop } = useThemeDefinition().definition;

  return (
    <button
      ref={ref}
      type="button"
      data-desktop-icon
      data-cy="desktop-icon"
      data-icon-id={id}
      className={styles.desktopIcon}
      onClick={() => onSelect(id)}
      onDoubleClick={onOpen}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;

        // Enter would only select the icon, like a click. Holding it down opens one window.
        event.preventDefault();
        if (event.repeat) return;
        onSelect(id);
        onOpen();
      }}
      onPointerEnter={onApproach}
      onFocus={onApproach}
      aria-pressed={selected}
    >
      <span className={selected ? desktop.iconImageSelected : ""}>
        {iconSrc ? (
          <Image src={iconSrc} alt="" width={64} height={64} className={styles.iconImage} />
        ) : (
          <ThemeIcon name={themeIcon} small />
        )}
      </span>

      <span
        className={`${styles.label} ${selected ? desktop.iconLabelSelected : desktop.iconLabel}`}
      >
        {label}
      </span>
    </button>
  );
}
