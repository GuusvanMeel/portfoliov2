import type { ReactNode } from "react";
import AboutApp from "@/components/apps/AboutApp/AboutApp";
import ContactApp from "@/components/apps/ContactApp/ContactApp";
import ErrorApp from "@/components/apps/ErrorApp/ErrorApp";
import MinesweeperApp from "@/components/apps/MinesweeperApp/MinesweeperApp";
import NotepadApp from "@/components/apps/NotepadApp/NotepadApp";
import PinballApp from "@/components/apps/PinballApp/PinballApp";
import ProjectApp from "@/components/apps/ProjectApp/ProjectApp";
import SnakeApp from "@/components/apps/SnakeApp/SnakeApp";
import ThemeSwitcher from "@/components/ThemeSwitcher/ThemeSwitcher";
import { messages } from "@/content/en";
import type { AppType, MenuApp, WindowState } from "@/features/windows/types";
import type { StartPlace } from "@/features/windows/windowPlacement";

/** What the content of a window can do with its own window. */
export type AppActions = {
  /** Whether the window is in front. */
  active: boolean;
  /** Whether an error window puts the focus on its button. */
  takesFocus: boolean;
  close: () => void;
  showVersion: (index: number) => void;
  showPicture: (index: number) => void;
};

export type AppDefinition = {
  title: string;
  /** "auto": as wide as the content. */
  width: number | "auto";
  /** "auto": as high as the content. */
  height: number | "auto";
  startPlace: StartPlace;
  render: (window: WindowState, actions: AppActions) => ReactNode;
};

const apps = messages.apps;

/** The start menu shows the apps in this order. */
export const menuApps: readonly MenuApp[] = ["theme-switcher", "about", "contact"];

export const appDefinitions: Record<AppType, AppDefinition> = {
  "theme-switcher": {
    title: apps.themeSwitcher.title,
    width: 344,
    height: "auto",
    render: () => <ThemeSwitcher />,
    startPlace: { from: "left", share: 0.18 },
  },
  projects: {
    title: apps.project.title,
    width: 818, // content width + 8 px padding
    height: 628, // content height + 8 px padding
    render: (window, { showVersion, showPicture }) => (
      <ProjectApp
        project={window.project!}
        versionIndex={window.versionIndex}
        onVersionChange={showVersion}
        pictureIndex={window.pictureIndex}
        onPictureChange={showPicture}
      />
    ),
    startPlace: { from: "left", share: 0.25 },
  },
  about: {
    title: apps.about.title,
    width: 250,
    height: 250,
    render: () => <AboutApp />,
    startPlace: { from: "right", distance: 420 }, // just left of the contact window
  },
  contact: {
    title: apps.contact.title,
    width: 360,
    height: 500,
    render: () => <ContactApp />,
    startPlace: { from: "right", distance: 40 },
  },
  notepad: {
    title: apps.notepad.title,
    width: 480,
    height: 360,
    render: (window) => <NotepadApp frontCount={window.zIndex} />,
    startPlace: { from: "left", share: 0.3 },
  },
  pinball: {
    title: apps.pinball.title,
    width: "auto",
    height: "auto",
    render: ({ id }, { active }) => <PinballApp windowId={id} active={active} />,
    startPlace: { from: "left", share: 0.2 },
  },
  minesweeper: {
    title: apps.minesweeper.title,
    width: "auto", // every level has its own width
    height: "auto",
    render: ({ id }, { active }) => <MinesweeperApp windowId={id} active={active} />,
    startPlace: { from: "left", share: 0.22 },
  },
  snake: {
    title: apps.snake.title,
    width: "auto",
    height: "auto",
    render: ({ id }, { active }) => <SnakeApp windowId={id} active={active} />,
    startPlace: { from: "left", share: 0.32 },
  },
  error: {
    title: apps.error.title,
    width: 340,
    height: "auto",
    render: (window, { takesFocus, close }) => (
      <ErrorApp text={window.message!.body} takesFocus={takesFocus} onClose={close} />
    ),
    startPlace: { from: "left", share: 0.3 }, // not used: every error window opens in its own place
  },
};
