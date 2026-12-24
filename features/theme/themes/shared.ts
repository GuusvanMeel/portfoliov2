import { pixelGlyph } from "@/features/theme/pixelGlyph";
import type { Glyph, GlyphName, MetricName, ThemeDefinition } from "@/features/theme/types";

// What several styles have in common. A style still decides everything itself: it takes a part from
// here only when the original looks like that, and replaces what differs.

/** The seven pictures in `public/icons/<folder>/`. */
export const iconFiles = (folder: string): ThemeDefinition["icons"]["files"] => ({
  "start-button": `/icons/${folder}/TaskbarLogo.png`,
  "theme-switcher": `/icons/${folder}/ThemeSwitcher.png`,
  about: `/icons/${folder}/About.png`,
  contact: `/icons/${folder}/Contact.png`,
  notepad: `/icons/${folder}/Notepad.png`,
  "admin-login": `/icons/${folder}/Login.png`,
  project: `/icons/${folder}/Project.png`,
});

/** A bar of 40 px, a window without a frame, and controls of about 24 px. */
export const usualMetrics: Record<MetricName, string> = {
  "--taskbar-height": "40px",
  "--taskbar-padding": "0 4px",
  "--taskbar-gap": "4px",
  "--taskbar-entry-height": "32px",
  "--taskbar-entry-width": "190px",
  "--taskbar-icon-size": "20px",
  "--start-button-height": "32px",
  "--start-button-padding": "0 10px 0 6px",
  "--start-icon-size": "24px",
  "--start-menu-width": "230px",
  "--start-menu-padding": "3px",
  "--start-menu-item-padding": "4px 10px",
  "--start-menu-icon-size": "32px",
  "--window-padding": "0",
  "--window-content-margin": "0",
  "--window-content-padding": "10px",
  "--title-bar-height": "24px",
  "--title-bar-margin": "0",
  "--title-bar-padding": "0 4px",
  "--title-bar-gap": "4px",
  "--title-margin": "0 auto",
  "--title-icon-size": "16px",
  "--title-button-width": "18px",
  "--title-button-height": "18px",
  "--desktop-icon-size": "48px",
  "--button-height": "24px",
  "--button-min-width": "75px",
  "--field-height": "24px",
  "--version-tab-height": "24px",
  "--version-tab-padding": "0 10px",
  "--version-tab-gap": "0px",
  "--version-list-margin": "0 2px",
  "--version-page-padding": "8px",
};

type SharedGlyphs = Pick<
  Record<GlyphName, Glyph>,
  "taskbarClose" | "previous" | "next" | "play" | "stop" | "check"
>;

/** The mark of the chosen style in a menu, also for styles that draw all other symbols themselves. */
export const pixelCheck = pixelGlyph(
  ".......#",
  "......##",
  "#....##.",
  "##..##..",
  ".####...",
  "..##....",
);
export const smoothCheck: Glyph = {
  width: 11,
  height: 9,
  path: "M0 4.900L1.400 3.500 4 6.100 9.600 .500 11 1.900 4 8.900z",
};

/** For systems with bitmap letters. */
export const pixelGlyphs: SharedGlyphs = {
  taskbarClose: pixelGlyph(
    "##....##",
    ".##..##.",
    "..####..",
    "...##...",
    "..####..",
    ".##..##.",
    "##....##",
  ),
  previous: pixelGlyph("...#", "..##", ".###", "####", ".###", "..##", "...#"),
  next: pixelGlyph("#...", "##..", "###.", "####", "###.", "##..", "#..."),
  play: pixelGlyph("#....", "##...", "###..", "####.", "#####", "####.", "###..", "##...", "#...."),
  stop: pixelGlyph("#######", "#######", "#######", "#######", "#######", "#######", "#######"),
  check: pixelCheck,
};

/** For systems with smooth letters. */
export const smoothGlyphs: SharedGlyphs = {
  taskbarClose: {
    width: 9,
    height: 9,
    path: "M1 0l3.500 3.500L8 0l1 1-3.500 3.500L9 8 8 9 4.500 5.500 1 9 0 8l3.500-3.500L0 1z",
  },
  previous: { width: 7, height: 10, path: "M5.700 0L7 1.300 3.300 5 7 8.700 5.700 10l-5-5z" },
  next: { width: 7, height: 10, path: "M1.300 0L0 1.300 3.700 5 0 8.700 1.300 10l5-5z" },
  play: { width: 9, height: 10, path: "M0 0l9 5-9 5z" },
  stop: { width: 9, height: 9, path: "M0 0h9v9H0z" },
  check: smoothCheck,
};

/** Thin lines of 1 px in a box of 10 px, as in every system after 2010. */
export const thinWindowGlyphs = {
  minimize: { width: 10, height: 10, path: "M0 4.500h10v1H0z", sharp: true },
  maximize: { width: 10, height: 10, path: "M0 0h10v10H0zM1 1v8h8V1z", sharp: true },
  close: {
    width: 10,
    height: 10,
    path: "M.7 0L5 4.300 9.300 0l.7.700L5.700 5 10 9.300l-.700.700L5 5.700.700 10 0 9.300 4.300 5 0 .700z",
  },
};

/** The bar of 16 px with an arrow at both ends. The style adds the colours and the arrows. */
export const arrowScrollbar =
  "[&::-webkit-scrollbar]:w-[16px] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[16px]";

/** A thin round bar without arrows on a light background. */
export const thinScrollbar =
  "[&::-webkit-scrollbar]:w-[12px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-3 [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#00000070] [&::-webkit-scrollbar-thumb]:bg-clip-padding [&::-webkit-scrollbar-thumb]:hover:bg-[#000000a0] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#8a8a8a_transparent]";
