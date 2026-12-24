"use client";

import Image from "next/image";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./DesktopIcon.module.css";

type DesktopIconProps = {
  id: string;
  label: string;
  /** Empty for a project without a picture: it gets the program icon of the theme. */
  iconSrc: string;
  selected: boolean;
  onSelect: (id: string) => void;
  onOpen: () => void;
};

export default function DesktopIcon({
  id,
  label,
  iconSrc,
  selected,
  onSelect,
  onOpen,
}: Readonly<DesktopIconProps>) {
  const { desktop } = useThemeDefinition().definition;

  return (
    <button
      type="button"
      data-desktop-icon
      data-cy="desktop-icon"
      data-icon-id={id}
      className={styles.desktopIcon}
      onClick={() => onSelect(id)}
      onDoubleClick={onOpen}
      aria-pressed={selected}
    >
      <span className={selected ? desktop.iconImageSelected : ""}>
        {iconSrc ? (
          <Image src={iconSrc} alt="" width={64} height={64} className={styles.iconImage} />
        ) : (
          <ThemeIcon name="project" small />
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
