"use client";

import Image from "next/image";
import type { ThemeIconName } from "@/features/theme/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ThemeIcon.module.css";

type ThemeIconProps = Readonly<{
  name: ThemeIconName;
  /** Drawn smaller than the picture is: sharp pixels would drop lines then. */
  small?: boolean;
  className?: string;
}>;

/** An icon of the current theme. The text next to it is its name, so the picture has none. */
export default function ThemeIcon({ name, small = false, className = "" }: ThemeIconProps) {
  const { icons } = useThemeDefinition().definition;

  return (
    <Image
      src={icons.files[name]}
      alt=""
      width={32}
      height={32}
      unoptimized // the original pixels, not a resized copy
      draggable={false}
      data-cy="theme-icon"
      data-icon={name}
      className={`${styles.icon} ${small ? "" : icons.className} ${className}`}
    />
  );
}
