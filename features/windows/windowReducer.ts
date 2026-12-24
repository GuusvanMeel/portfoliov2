import type { WindowAction, WindowManagerState } from "@/features/windows/types";

export const themeSwitcherStartupId = "theme-switcher-startup";
export const contactStartupId = "Contact-startup";

export const initialWindowManagerState: WindowManagerState = {
  windows: [
    {
      id: themeSwitcherStartupId,
      type: "theme-switcher",
      minimized: false,
      zIndex: 1,
      versionIndex: 0,
      pictureIndex: 0,
    },
    {
      id: contactStartupId,
      type: "contact",
      minimized: false,
      zIndex: 0,
      versionIndex: 0,
      pictureIndex: 0,
    },
  ],
  activeWindowId: themeSwitcherStartupId,
  highestZIndex: 1,
};

function clearActiveIf(activeWindowId: string | null, id: string) {
  return activeWindowId === id ? null : activeWindowId;
}

export function windowReducer(state: WindowManagerState, action: WindowAction): WindowManagerState {
  switch (action.type) {
    case "open": {
      if (action.appType === "projects" && !action.project) {
        throw new Error("Project window requires a project");
      }

      // An app has one window; only projects can be open more than once.
      const existing = state.windows.find((window) => window.type === action.appType);
      if (existing && action.appType !== "projects") {
        return windowReducer(state, { type: "focus", id: existing.id });
      }

      return {
        windows: [
          ...state.windows,
          {
            id: action.id,
            type: action.appType,
            minimized: false,
            project: action.appType === "projects" ? action.project : undefined,
            versionIndex: 0,
            pictureIndex: 0,
            zIndex: state.highestZIndex + 1,
          },
        ],
        activeWindowId: action.id,
        highestZIndex: state.highestZIndex + 1,
      };
    }

    case "focus":
      return {
        windows: state.windows.map((window) =>
          window.id === action.id
            ? { ...window, zIndex: state.highestZIndex + 1, minimized: false }
            : window,
        ),
        activeWindowId: action.id,
        highestZIndex: state.highestZIndex + 1,
      };

    case "move": {
      const current = state.windows.find((window) => window.id === action.id);
      const { x, y } = action.position;

      if (!current || (current.position?.x === x && current.position.y === y)) {
        return state;
      }

      return {
        ...state,
        windows: state.windows.map((window) =>
          window.id === action.id ? { ...window, position: { x, y } } : window,
        ),
      };
    }

    case "show-version": {
      const current = state.windows.find((window) => window.id === action.id);
      // Choosing the version that is shown changes nothing, also not its picture.
      if (!current || current.versionIndex === action.index) return state;

      return {
        ...state,
        windows: state.windows.map((window) =>
          window.id === action.id
            ? { ...window, versionIndex: action.index, pictureIndex: 0 }
            : window,
        ),
      };
    }

    case "show-picture":
      return {
        ...state,
        windows: state.windows.map((window) =>
          window.id === action.id ? { ...window, pictureIndex: action.index } : window,
        ),
      };

    case "minimize":
      return {
        ...state,
        windows: state.windows.map((window) =>
          window.id === action.id ? { ...window, minimized: true } : window,
        ),
        activeWindowId: clearActiveIf(state.activeWindowId, action.id),
      };

    case "close":
      return {
        ...state,
        windows: state.windows.filter((window) => window.id !== action.id),
        activeWindowId: clearActiveIf(state.activeWindowId, action.id),
      };
  }
}
