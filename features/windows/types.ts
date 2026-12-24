import type { DisplayProject } from "@/features/projects/types";

export type AppType = "theme-switcher" | "projects" | "about" | "contact";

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
  | { type: "minimize"; id: string }
  | { type: "close"; id: string };
