"use client";

import Image from "next/image";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
import { gameIcon, isGame } from "@/features/games/games";
import type { TaskbarApp } from "@/features/windows/types";
import styles from "./WindowIcon.module.css";

type WindowIconProps = Readonly<{
  type: TaskbarApp;
  /** The picture of a project. Without one it gets the program icon of the theme. */
  iconSrc?: string;
  className?: string;
}>;

/** The small icon of a window, in its title bar and in the taskbar. */
export default function WindowIcon({ type, iconSrc, className = "" }: WindowIconProps) {
  const picture = isGame(type) ? gameIcon(type) : iconSrc;
  if (!picture) {
    const name = isGame(type) || type === "projects" ? "project" : type;
    return <ThemeIcon name={name} small className={className} />;
  }

  return (
    <Image
      src={picture}
      alt=""
      width={32}
      height={32}
      draggable={false}
      className={`${styles.picture} ${className}`}
    />
  );
}
