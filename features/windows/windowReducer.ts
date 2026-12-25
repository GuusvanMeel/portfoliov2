import type { WindowAction, WindowManagerState, WindowState } from "@/features/windows/types";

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

/** Puts a new window in front of the others. */
function addWindow(
  state: WindowManagerState,
  window: Pick<WindowState, "id" | "type"> & Partial<WindowState>,
): WindowManagerState {
  const zIndex = state.highestZIndex + 1;

  return {
    windows: [
      ...state.windows,
      { minimized: false, versionIndex: 0, pictureIndex: 0, ...window, zIndex },
    ],
    activeWindowId: window.id,
    highestZIndex: zIndex,
  };
}

/** The error window in front of the other error windows. */
function frontError(windows: WindowState[]) {
  return windows
    .filter((window) => window.type === "error")
    .reduce<WindowState | null>(
      (front, window) => (front && front.zIndex > window.zIndex ? front : window),
      null,
    );
}

export function windowReducer(state: WindowManagerState, action: WindowAction): WindowManagerState {
  switch (action.type) {
    case "open": {
      if (action.appType === "projects" && !action.project) {
        throw new Error("Project window requires a project");
      }

      // An app has one window; a project can be open more than once.
      const existing = state.windows.find((window) => window.type === action.appType);
      if (existing && action.appType !== "projects") {
        return windowReducer(state, { type: "focus", id: existing.id });
      }

      return addWindow(state, {
        id: action.id,
        type: action.appType,
        project: action.appType === "projects" ? action.project : undefined,
      });
    }

    case "open-error":
      return addWindow(state, {
        id: action.id,
        type: "error",
        message: action.message,
        position: action.position,
      });

    case "close-errors": {
      const windows = state.windows.filter((window) => window.type !== "error");
      const activeIsLeft = windows.some((window) => window.id === state.activeWindowId);

      return { ...state, windows, activeWindowId: activeIsLeft ? state.activeWindowId : null };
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

    case "close": {
      const closed = state.windows.find((window) => window.id === action.id);
      const windows = state.windows.filter((window) => window.id !== action.id);
      const isActiveError = closed?.type === "error" && state.activeWindowId === action.id;

      return {
        ...state,
        windows,
        // Error messages are read one after another, from front to back.
        activeWindowId: isActiveError
          ? (frontError(windows)?.id ?? null)
          : clearActiveIf(state.activeWindowId, action.id),
      };
    }
  }
}
