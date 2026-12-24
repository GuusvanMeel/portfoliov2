"use client";

import Image from "next/image";
import type { ThemeIconName } from "@/features/theme/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";

/** An icon of the current theme. The text next to it is its name, so the picture has none. */
export default function ThemeIcon({ name }: Readonly<{ name: ThemeIconName }>) {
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
      className={icons.className}
    />
  );
}
