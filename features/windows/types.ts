import type { GameId } from "@/features/games/types";
import type { DisplayProject } from "@/features/projects/types";

export type AppType =
  "theme-switcher" | "projects" | "about" | "contact" | "notepad" | "error" | GameId;

/** The apps in the start menu. */
export type MenuApp = Exclude<AppType, "projects" | "notepad" | "error" | GameId>;

/** What has an icon and an entry in the taskbar. Error messages have neither. */
export type TaskbarApp = Exclude<AppType, "error">;

export type ErrorMessage = { title: string; body: string };

/** Pixels from the top left of the work area: the desktop without the taskbar. */
export type Position = { x: number; y: number };

export type WindowState = {
  id: string;
  type: AppType;
  minimized: boolean;
  zIndex: number;
  /** Undefined until the window has been shown for the first time, unless it opened in a place. */
  position?: Position;
  project?: DisplayProject;
  /** What an error window says. */
  message?: ErrorMessage;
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
  | { type: "open"; id: string; appType: TaskbarApp; project?: DisplayProject }
  | { type: "open-error"; id: string; message: ErrorMessage; position: Position }
  | { type: "close-errors" }
  | { type: "focus"; id: string }
  | { type: "move"; id: string; position: Position }
  | { type: "show-version"; id: string; index: number }
  | { type: "show-picture"; id: string; index: number }
  | { type: "minimize"; id: string }
  | { type: "close"; id: string };
