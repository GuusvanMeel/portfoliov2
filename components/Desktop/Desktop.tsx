"use client";

import dynamic from "next/dynamic";
import { useRef, type CSSProperties } from "react";
import { projectImage } from "@/features/images/imageUrls";
import type { Project } from "@/features/projects/types";
import DesktopIcon from "@/components/DesktopIcon/DesktopIcon";
import Taskbar, { type TaskbarWindow } from "@/components/Taskbar/Taskbar";
import WindowFrame from "@/components/WindowFrame/WindowFrame";
import WindowIcon from "@/components/WindowIcon/WindowIcon";
import { pinballIsOnline } from "@/config/games";
import { messages } from "@/content/en";
import { useDesktopIconSelection } from "@/features/desktop/useDesktopIconSelection";
import { useErrorSeries } from "@/features/errors/useErrorSeries";
import { gameIcon } from "@/features/games/games";
import { gameIds } from "@/features/games/types";
import { useRoundsOfWindows } from "@/features/games/useRoundsOfWindows";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { appDefinitions } from "@/features/windows/appDefinitions";
import type { TaskbarApp, WindowState } from "@/features/windows/types";
import { useWindowManager } from "@/features/windows/useWindowManager";
import styles from "./Desktop.module.css";

const gamesOnDesktop = gameIds.filter((game) => game !== "pinball" || pinballIsOnline);

const DraggableWindow = dynamic(() => import("@/components/DraggableWindow/DraggableWindow"), {
  ssr: false,
});

function getWindowTitle(window: WindowState) {
  if (window.type === "projects" && window.project) {
    return window.project.title;
  }
  if (window.message) return window.message.title;

  return appDefinitions[window.type].title;
}

/** Error windows have no icon and no entry in the taskbar, like those of real systems. */
const hasTaskbarEntry = (window: WindowState): window is WindowState & { type: TaskbarApp } =>
  window.type !== "error";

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
    openError,
    closeErrors,
    focusWindow,
    moveWindow,
    showVersion,
    showPicture,
    minimizeWindow,
    closeWindow,
  } = useWindowManager();
  useRoundsOfWindows(windows);
  const { selectedIconId, select } = useDesktopIconSelection();
  const { name, definition } = useThemeDefinition();

  const windowLayer = useRef<HTMLDivElement>(null);
  const {
    iconRef: errorIconRef,
    running: errorsAreComing,
    start: startErrors,
    prepare: prepareErrors,
  } = useErrorSeries({
    openCount: windows.filter((window) => window.type === "error").length,
    openError,
    closeErrors,
    getArea: () => windowLayer.current!.getBoundingClientRect(),
  });

  const iconProps = (id: string) => ({ id, selected: selectedIconId === id, onSelect: select });

  const taskbarWindows: TaskbarWindow[] = windows.filter(hasTaskbarEntry).map((window) => ({
    id: window.id,
    title: getWindowTitle(window),
    minimized: window.minimized,
    active: window.id === activeWindowId,
    type: window.type,
    iconSrc: getProjectIcon(window),
  }));

  return (
    <div
      data-cy="desktop"
      data-theme={name}
      className={`absolute inset-0 overflow-clip ${definition.desktop.background} ${definition.desktop.text}`}
      style={definition.metrics as CSSProperties}
    >
      <div className={styles.icons}>
        {projects.map((project) => (
          <DesktopIcon
            key={project.id}
            {...iconProps(`project-${project.id}`)}
            iconSrc={projectImage.desktopIcon(project.desktopIconSrc)}
            label={`${project.title}${messages.desktop.iconSuffix}`}
            onOpen={() => openWindow("projects", project)}
          />
        ))}
        <DesktopIcon
          {...iconProps("notepad")}
          themeIcon="notepad"
          label={`${messages.apps.notepad.title}${messages.desktop.iconSuffix}`}
          onOpen={() => openWindow("notepad")}
        />
        {gamesOnDesktop.map((game) => (
          <DesktopIcon
            key={game}
            {...iconProps(game)}
            iconSrc={gameIcon(game)}
            label={`${messages.apps[game].title}${messages.desktop.iconSuffix}`}
            onOpen={() => openWindow(game)}
          />
        ))}
        <DesktopIcon
          {...iconProps("do-not-press")}
          ref={errorIconRef}
          iconSrc="/icons/doNotPress.png"
          label={`${messages.desktop.doNotPress}${messages.desktop.iconSuffix}`}
          onOpen={startErrors}
          onApproach={prepareErrors}
        />
      </div>

      <div
        ref={windowLayer}
        data-cy="window-layer"
        data-window-layer=""
        className={styles.windowLayer}
      >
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
                    hasTaskbarEntry(window) && (
                      <WindowIcon
                        type={window.type}
                        iconSrc={getProjectIcon(window)}
                        className={definition.window.titleIcon}
                      />
                    )
                  }
                  onClose={() => closeWindow(window.id)}
                  onMinimize={hasTaskbarEntry(window) ? () => minimizeWindow(window.id) : undefined}
                >
                  {app.render(window, {
                    active: window.id === activeWindowId,
                    showVersion: (index) => showVersion(window.id, index),
                    showPicture: (index) => showPicture(window.id, index),
                    takesFocus: window.id === activeWindowId && !errorsAreComing,
                    close: () => closeWindow(window.id),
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
