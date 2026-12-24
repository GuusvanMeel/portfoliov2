"use client";

import Image from "next/image";
import ThemeIcon from "@/components/ThemeIcon/ThemeIcon";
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
  if (type !== "projects") return <ThemeIcon name={type} small className={className} />;
  if (!iconSrc) return <ThemeIcon name="project" small className={className} />;

  return (
    <Image
      src={iconSrc}
      alt=""
      width={32}
      height={32}
      draggable={false}
      className={`${styles.picture} ${className}`}
    />
  );
}
