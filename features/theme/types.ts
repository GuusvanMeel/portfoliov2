import type { MenuApp } from "@/features/windows/types";

// The contract of a style. Every field is described in docs/style-core.md; a test keeps the two equal.

/** What the visitor sees while dragging a window. */
export type WindowGhost = {
  /** translucent: the window itself moves. outline: an empty box moves, the window follows on release. */
  kind: "translucent" | "outline";
  className: string;
};

/** A symbol on a button, drawn in the text colour. Pixel art is made with `pixelGlyph`. */
export type Glyph = {
  width: number;
  height: number;
  /** SVG path data. */
  path: string;
  /** Pixel art keeps hard edges. */
  sharp?: boolean;
};

export type GlyphName =
  | "minimize"
  | "maximize"
  | "close"
  | "taskbarClose"
  | "previous"
  | "next"
  | "play"
  | "stop"
  | "check";

export type ThemeIconName = MenuApp | "notepad" | "start-button" | "admin-login" | "project";

/** Every size that differs between styles. CSS modules read them as CSS variables. */
export type MetricName =
  | "--taskbar-height"
  | "--taskbar-padding"
  | "--taskbar-gap"
  | "--taskbar-entry-height"
  | "--taskbar-entry-width"
  | "--taskbar-icon-size"
  | "--start-button-height"
  | "--start-button-padding"
  | "--start-icon-size"
  | "--start-menu-width"
  | "--start-menu-padding"
  | "--start-menu-item-padding"
  | "--start-menu-icon-size"
  | "--window-padding"
  | "--window-content-margin"
  | "--window-content-padding"
  | "--title-bar-height"
  | "--title-bar-margin"
  | "--title-bar-padding"
  | "--title-bar-gap"
  | "--title-margin"
  | "--title-icon-size"
  | "--title-button-width"
  | "--title-button-height"
  | "--desktop-icon-size"
  | "--button-height"
  | "--button-min-width"
  | "--field-height"
  | "--version-tab-height"
  | "--version-tab-padding"
  | "--version-tab-gap"
  | "--version-list-margin"
  | "--version-page-padding";

/** The kinds of systems, in the order of their buttons in the theme switcher. */
export const themeFamilies = ["windows", "macintosh", "linux", "other"] as const;

export type ThemeFamily = (typeof themeFamilies)[number];

/** Everything that differs between themes. Texts are Tailwind classes unless described otherwise. */
export type ThemeDefinition = {
  system: {
    /** The full name of the system, as visitors see it. */
    name: string;
    family: ThemeFamily;
    /** The year in which this version came out. */
    year: number;
  };
  metrics: Record<MetricName, string>;
  desktop: {
    background: string;
    /** The system letter: font, size and colour for everything that sets nothing itself. */
    text: string;
    iconImageSelected: string;
    iconLabel: string;
    iconLabelSelected: string;
  };
  window: {
    frame: string;
    frameInactive: string;
    titleBar: string;
    titleBarInactive: string;
    titleIcon: string;
    title: string;
    titleInactive: string;
    content: string;
    ghost: WindowGhost;
  };
  controls: {
    button: string;
    /** The button that Enter presses. */
    defaultButton: string;
    /** The minimize button. */
    windowButton: string;
    /** Never usable: windows have a fixed size. */
    maximizeButton: string;
    closeButton: string;
    /** Added to all title bar buttons of a window that is not in front. */
    windowButtonInactive: string;
    textField: string;
    status: string;
    statusError: string;
    /** For every area that can scroll. */
    scrollbar: string;
  };
  glyphs: Record<GlyphName, Glyph>;
  /** The buttons of the theme switcher: the logo of a kind of systems above its name. */
  themeSwitcher: {
    kind: string;
    /** The button whose menu is open. Differs by more than colour. */
    kindOpen: string;
  };
  project: {
    title: string;
    label: string;
    image: string;
    /** The bar with the controls under the pictures. */
    pictureBar: string;
    tag: string;
    link: string;
    description: string;
    duration: string;
  };
  /** The tabs that choose a version of a project. */
  versions: {
    row: string;
    /** Has the same width as `tabChosen`, so no tab moves when another one is chosen. */
    tab: string;
    tabChosen: string;
    /** The page below the tabs. */
    page: string;
    /** The buttons at the end of a row that is too narrow. */
    arrow: string;
  };
  taskbar: {
    /** The side of the screen the bar is on. Menus open away from it. */
    edge: "top" | "bottom";
    bar: string;
    startButton: string;
    startButtonOpen: string;
    startLabel: string;
    separator: string;
    windowButton: string;
    windowButtonActive: string;
    windowCloseButton: string;
    tray: string;
  };
  startMenu: {
    panel: string;
    /** Where the banner with the name of the site is. */
    bannerSide: "left" | "top" | "none";
    banner: string;
    list: string;
    item: string;
    separator: string;
  };
  icons: {
    files: Record<ThemeIconName, string>;
    /** How the pictures are drawn at their full size, for example with sharp pixels. */
    className: string;
  };
  sounds: {
    /** The address of the sound of an error message. */
    error: string;
  };
};
