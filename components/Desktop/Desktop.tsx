"use client";

import dynamic from "next/dynamic";
import type { CSSProperties } from "react";
import { projectImage } from "@/features/images/imageUrls";
import type { Project } from "@/features/projects/types";
import DesktopIcon from "@/components/DesktopIcon/DesktopIcon";
import Taskbar, { type TaskbarWindow } from "@/components/Taskbar/Taskbar";
import WindowFrame from "@/components/WindowFrame/WindowFrame";
import WindowIcon from "@/components/WindowIcon/WindowIcon";
import { messages } from "@/content/en";
import { useDesktopIconSelection } from "@/features/desktop/useDesktopIconSelection";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { appDefinitions } from "@/features/windows/appDefinitions";
import type { WindowState } from "@/features/windows/types";
import { useWindowManager } from "@/features/windows/useWindowManager";
import styles from "./Desktop.module.css";

const DraggableWindow = dynamic(() => import("@/components/DraggableWindow/DraggableWindow"), {
  ssr: false,
});

function getWindowTitle(window: WindowState) {
  if (window.type === "projects" && window.project) {
    return window.project.title;
  }

  return appDefinitions[window.type].title;
}

function getProjectIcon(window: WindowState) {
  return window.type === "projects" && window.project?.desktopIconSrc
    ? projectImage.desktopIcon(window.project.desktopIconSrc)
    : undefined;
}

export default function Desktop({ projects }: Readonly<{ projects: Project[] }>) {
  const {
    windows,
    activeWindowId,
    openWindow,
    focusWindow,
    moveWindow,
    showPicture,
    minimizeWindow,
    closeWindow,
  } = useWindowManager();
  const { selectedIconId, select } = useDesktopIconSelection();
  const { name, definition } = useThemeDefinition();

  const taskbarWindows: TaskbarWindow[] = windows.map((window) => ({
    id: window.id,
    title: getWindowTitle(window),
    minimized: window.minimized,
    active: window.id === activeWindowId,
    type: window.type,
    iconSrc: getProjectIcon(window),
  }));
  const area = definition.taskbar.edge === "top" ? styles.taskbarTop : styles.taskbarBottom;

  return (
    <div
      data-cy="desktop"
      data-theme={name}
      className={`absolute inset-0 overflow-clip ${definition.desktop.background} ${definition.desktop.text}`}
      style={definition.metrics as CSSProperties}
    >
      <div className={`${styles.icons} ${area}`}>
        {projects.map((project) => {
          const iconId = `project-${project.id}`;

          return (
            <DesktopIcon
              key={project.id}
              id={iconId}
              iconSrc={projectImage.desktopIcon(project.desktopIconSrc)}
              label={`${project.title}${messages.desktop.projectIconSuffix}`}
              selected={selectedIconId === iconId}
              onSelect={select}
              onOpen={() => openWindow("projects", project)}
            />
          );
        })}
      </div>

      <div data-cy="window-layer" className={`${styles.windowLayer} ${area}`}>
        {windows
          .filter((window) => !window.minimized)
          .map((window) => {
            const app = appDefinitions[window.type];

            return (
              <DraggableWindow
                key={window.id}
                width={app.width}
                height={app.height}
                zIndex={window.zIndex}
                position={window.position}
                onFocus={() => focusWindow(window.id)}
                onMove={(position) => moveWindow(window.id, position)}
                startPlace={app.startPlace}
              >
                <WindowFrame
                  windowId={window.id}
                  windowType={window.type}
                  title={getWindowTitle(window)}
                  active={window.id === activeWindowId}
                  icon={
                    <WindowIcon
                      type={window.type}
                      iconSrc={getProjectIcon(window)}
                      className={definition.window.titleIcon}
                    />
                  }
                  onClose={() => closeWindow(window.id)}
                  onMinimize={() => minimizeWindow(window.id)}
                >
                  {app.render(window, {
                    showPicture: (index) => showPicture(window.id, index),
                  })}
                </WindowFrame>
              </DraggableWindow>
            );
          })}
      </div>
      <Taskbar
        windows={taskbarWindows}
        onWindowClick={focusWindow}
        onCloseWindow={closeWindow}
        onOpenApp={openWindow}
      />
    </div>
  );
}
