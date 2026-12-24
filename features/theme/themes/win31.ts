import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 3.1".

const raised =
  "bg-[#c0c0c0] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#808080,inset_-2px_-2px_#808080]";
const pressed =
  "enabled:active:pt-[4px] enabled:active:shadow-[inset_1px_1px_#808080,inset_2px_2px_#808080]";
const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-5px]";
const button = `rounded-[3px] border border-black ${raised} ${pressed} ${focus} font-bold disabled:text-[#606060]`;
const titleButton =
  "bg-[#c0c0c0] text-black focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-3px]";
const field = "border border-black bg-white text-black";
const frame =
  "border border-black bg-[#c0c0c0] shadow-[inset_0_0_0_3px_#c0c0c0,inset_0_0_0_4px_#000000]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[3px] bg-[#c0c0c0] text-black shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000,inset_2px_2px_#ffffff,inset_-2px_0_#808080] focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-5px]";

export const win31: ThemeDefinition = {
  system: { name: "Windows 3.1", family: "windows", year: 1992 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0 4px",
    "--start-menu-padding": "1px",
    "--window-padding": "4px",
    "--title-bar-height": "19px",
    // The control menu is on the left and two buttons are on the right.
    "--title-bar-padding": "0 0 0 36px",
    "--title-bar-gap": "0",
    "--title-button-height": "18px",
    "--button-height": "26px",
  },
  desktop: {
    background: "bg-[#c0c0c0]",
    text: "text-[11px] text-black [font-family:'GuusOS_MS_Sans_Serif',Arial,sans-serif]",
    iconImageSelected: "",
    iconLabel: "bg-[#c0c0c0] text-black",
    iconLabelSelected: "bg-[#000080] text-white",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar: "border-b border-black bg-[#000080]",
    titleBarInactive: "border-b border-black bg-white",
    titleIcon: "hidden",
    title: "font-bold text-white",
    titleInactive: "font-bold text-black",
    content: "bg-white text-black",
    ghost: { kind: "outline", className: "border-4 border-[#808080] opacity-70" },
  },
  controls: {
    button,
    defaultButton: `${button} outline-1 outline-black outline-offset-0`,
    windowButton: `${titleButton} border-l border-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#808080] active:shadow-[inset_1px_1px_#808080]`,
    maximizeButton:
      "border-l border-black bg-[#c0c0c0] text-[#808080] shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#808080]",
    closeButton: `${titleButton} order-first mr-[18px] ml-[-36px] border-r border-black hover:bg-[#dfdfdf] active:bg-[#808080]`,
    windowButtonInactive: "",
    textField: `${field} outline-none focus:shadow-[0_0_0_1px_#000080]`,
    status: "border border-[#808080] bg-[#c0c0c0] text-black",
    statusError: "border border-[#800000] bg-white font-bold text-[#800000]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[#d5d5d5] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-[#c0c0c0] [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#808080] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win31/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win31/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#808080_#dfdfdf]`,
  },
  glyphs: {
    ...pixelGlyphs,
    minimize: pixelGlyph("#######", ".#####.", "..###..", "...#..."),
    maximize: pixelGlyph("...#...", "..###..", ".#####.", "#######"),
    // The control menu, which closes the window with a double click.
    close: pixelGlyph("###########", "#.........#", "#.........#", "###########"),
  },
  themeSwitcher: {
    kind: `border border-black ${raised} ${focus} hover:bg-[#d0d0d0] active:shadow-[inset_1px_1px_#808080,inset_2px_2px_#808080]`,
    kindOpen: `border border-black bg-[#000080] text-white ${focus} focus-visible:outline-white`,
  },
  project: {
    title: "text-[18px] font-bold [font-family:Arial,sans-serif]",
    label: "font-bold",
    image: "border border-black bg-[#808080]",
    pictureBar: "border border-black bg-[#c0c0c0] text-black",
    tag: "border border-[#808080] bg-[#c0c0c0] text-black",
    link: button,
    description: `${field} text-[13px] [font-family:Arial,sans-serif]`,
    duration: "border border-[#808080] bg-[#c0c0c0] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} hover:text-[#000080]`,
    tabChosen: tab,
    page: "border border-black bg-[#c0c0c0] text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-black bg-white text-[13px] text-black",
    startButton: `rounded-[3px] border border-black ${raised} ${focus} font-bold`,
    startButtonOpen:
      "rounded-[3px] border border-black bg-[#c0c0c0] font-bold text-black shadow-[inset_1px_1px_#808080,inset_2px_2px_#808080]",
    startLabel: "",
    separator: "hidden",
    windowButton: "border border-black bg-[#c0c0c0] text-black hover:bg-[#dfdfdf]",
    windowButtonActive: "border border-black bg-[#000080] font-bold text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel: "border border-black bg-white",
    bannerSide: "top",
    banner:
      "border-b border-black bg-[#000080] py-[4px] text-center text-[13px] font-bold text-white",
    list: "",
    item: "text-black hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white focus-visible:outline-none",
    separator: "h-px bg-black",
  },
  icons: { files: iconFiles("Win31"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/win31.mp3" },
};
