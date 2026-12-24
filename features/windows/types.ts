import type { DisplayProject } from "@/features/projects/types";

export type AppType = "theme-switcher" | "projects" | "about" | "contact";

/** The apps in the start menu. Each has at most one window; a project may have more. */
export type MenuApp = Exclude<AppType, "projects">;

/** Pixels from the top left of the work area: the desktop without the taskbar. */
export type Position = { x: number; y: number };

export type WindowState = {
  id: string;
  type: AppType;
  minimized: boolean;
  zIndex: number;
  /** Undefined until the window has been shown for the first time. */
  position?: Position;
  project?: DisplayProject;
  /** The chosen version of a project window, 0 for the newest. Not used by other windows. */
  versionIndex: number;
  /** The current picture of a project window; other windows have no pictures. */
  pictureIndex: number;
};

export type WindowManagerState = {
  windows: WindowState[];
  activeWindowId: string | null;
  highestZIndex: number;
};

export type WindowAction =
  | { type: "open"; id: string; appType: AppType; project?: DisplayProject }
  | { type: "focus"; id: string }
  | { type: "move"; id: string; position: Position }
  | { type: "show-version"; id: string; index: number }
  | { type: "show-picture"; id: string; index: number }
  | { type: "minimize"; id: string }
  | { type: "close"; id: string };
