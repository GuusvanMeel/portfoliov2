"use client";

import Image from "next/image";
import styles from "./DesktopIcon.module.css";

type DesktopIconProps = {
  id: string;
  label: string;
  /** Empty for a project without a picture. */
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
  return (
    <button
      type="button"
      data-desktop-icon
      data-cy="desktop-icon"
      data-icon-id={id}
      className={`${styles.desktopIcon} ${selected ? styles.selected : ""}`}
      onClick={() => onSelect(id)}
      onDoubleClick={onOpen}
      aria-pressed={selected}
    >
      <span className={styles.iconBox}>
        {iconSrc ? (
          <Image src={iconSrc} alt="" width={64} height={64} className={styles.iconImage} />
        ) : (
          "▣"
        )}
      </span>

      <span className={styles.label}>{label}</span>
    </button>
  );
}
