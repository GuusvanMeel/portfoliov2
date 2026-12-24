import type { ReactNode } from "react";
import AboutApp from "@/components/apps/AboutApp/AboutApp";
import ContactApp from "@/components/apps/ContactApp/ContactApp";
import ProjectApp from "@/components/apps/ProjectApp/ProjectApp";
import ThemeSwitcher from "@/components/ThemeSwitcher/ThemeSwitcher";
import { messages } from "@/content/en";
import type { AppType, MenuApp, WindowState } from "@/features/windows/types";
import type { StartPlace } from "@/features/windows/windowPlacement";

/** What the content of a window can do with its own window. */
export type AppActions = {
  showVersion: (index: number) => void;
  showPicture: (index: number) => void;
};

export type AppDefinition = {
  title: string;
  width: number;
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
};
