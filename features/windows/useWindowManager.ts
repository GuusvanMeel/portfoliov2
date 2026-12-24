"use client";

import { useCallback, useReducer } from "react";
import { mapProjectToDisplayProject } from "@/features/projects/mappers";
import type { Project } from "@/features/projects/types";
import type { AppType, Position } from "@/features/windows/types";
import { initialWindowManagerState, windowReducer } from "@/features/windows/windowReducer";

/** Window state of the desktop: which windows are open, their stacking order and focus. */
export function useWindowManager() {
  const [state, dispatch] = useReducer(windowReducer, initialWindowManagerState);

  const openWindow = useCallback((appType: AppType, project?: Project) => {
    if (appType === "projects" && !project) {
      throw new Error("Project window requires a project");
    }

    dispatch({
      type: "open",
      id: `${appType}-${crypto.randomUUID()}`,
      appType,
      project: project ? mapProjectToDisplayProject(project) : undefined,
    });
  }, []);

  const focusWindow = useCallback((id: string) => dispatch({ type: "focus", id }), []);
  const moveWindow = useCallback(
    (id: string, position: Position) => dispatch({ type: "move", id, position }),
    [],
  );
  const showVersion = useCallback(
    (id: string, index: number) => dispatch({ type: "show-version", id, index }),
    [],
  );
  const showPicture = useCallback(
    (id: string, index: number) => dispatch({ type: "show-picture", id, index }),
    [],
  );
  const minimizeWindow = useCallback((id: string) => dispatch({ type: "minimize", id }), []);
  const closeWindow = useCallback((id: string) => dispatch({ type: "close", id }), []);

  return {
    windows: state.windows,
    activeWindowId: state.activeWindowId,
    openWindow,
    focusWindow,
    moveWindow,
    showVersion,
    showPicture,
    minimizeWindow,
    closeWindow,
  };
}
