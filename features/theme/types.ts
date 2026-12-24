import type { MenuApp } from "@/features/windows/types";

/** What the visitor sees while dragging a window. */
export type WindowGhost = {
  /** translucent: the window itself moves. outline: an empty box moves, the window follows on release. */
  kind: "translucent" | "outline";
  className: string;
};

export type ThemeIconName = MenuApp | "start-button" | "admin-login";

/** Everything that differs between themes. Values are Tailwind classes or asset paths. */
export type ThemeDefinition = {
  window: {
    frame: string;
    titleBar: string;
    titleBarInactive: string;
    content: string;
    ghost: WindowGhost;
  };
  controls: {
    button: string;
    windowButton: string;
    closeButton: string;
  };
  project: {
    image: string;
    /** The bar with the controls under the pictures. */
    pictureBar: string;
    tag: string;
    link: string;
    description: string;
    duration: string;
  };
  taskbar: {
    bar: string;
    startButton: string;
    windowButton: string;
    windowButtonActive: string;
    tray: string;
  };
  desktop: {
    background: string;
  };
  icons: {
    files: Record<ThemeIconName, string>;
    /** How the pictures are drawn, for example with sharp pixels. */
    className: string;
  };
};
