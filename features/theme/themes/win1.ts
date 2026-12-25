import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 1.0".

const focus =
  "focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-[#5555ff] focus-visible:outline-offset-1";
const box = "border border-black bg-white text-black";
const button = `rounded-[5px] ${box} ${focus} enabled:active:bg-black enabled:active:text-white disabled:text-[#606060]`;
const titleButton =
  "border-black bg-white text-black hover:bg-[#ffff55] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#5555ff]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[5px] bg-white text-black shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000] focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-[#5555ff] focus-visible:outline-offset-[-4px]";

export const win1: ThemeDefinition = {
  system: { name: "Windows 1.0", family: "windows", year: 1985 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0",
    "--taskbar-gap": "8px",
    "--start-button-height": "39px",
    "--start-button-padding": "0 14px 0 10px",
    "--start-menu-padding": "0",
    "--window-padding": "1px",
    "--title-bar-height": "18px",
    "--title-bar-padding": "0",
    "--title-bar-gap": "0",
  },
  desktop: {
    background: "bg-[#55ff55]",
    text: "text-[13px] text-black [font-family:Fixedsys,'Lucida_Console','DejaVu_Sans_Mono',Consolas,monospace] font-bold",
    iconImageSelected: "[filter:invert(1)]",
    iconLabel: "bg-white text-black",
    iconLabelSelected: "bg-black text-white",
  },
  window: {
    frame: "border border-black bg-white",
    frameInactive: "border border-black bg-white",
    titleBar: "border-b border-black bg-[#5555ff]",
    titleBarInactive:
      "border-b border-black bg-[conic-gradient(#ffffff_25%,#5555ff_0_50%,#ffffff_0_75%,#5555ff_0)] bg-size-[2px_2px]",
    titleIcon: "hidden",
    title: "bg-black px-[6px] leading-[17px] text-white",
    titleInactive: "bg-black px-[6px] leading-[17px] text-white",
    content: "bg-white text-black",
    ghost: { kind: "outline", className: "border-3 border-black opacity-60" },
  },
  controls: {
    button,
    defaultButton: `${button} shadow-[0_0_0_1px_#000000]`,
    windowButton: `${titleButton} border-l`,
    maximizeButton: "hidden",
    closeButton: `${titleButton} order-first border-r`,
    windowButtonInactive: "",
    textField: `${box} outline-none focus:shadow-[0_0_0_1px_#5555ff] focus:border-[#5555ff]`,
    status: box,
    statusError: "border border-black bg-[#ffff55] text-black",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[#ff5555] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-r-0 [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-white [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win1/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win1/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#000000_#ff5555]`,
  },
  glyphs: {
    ...pixelGlyphs,
    // The size box, which also made a window small.
    minimize: pixelGlyph(
      "#######",
      "#######",
      "##...##",
      "##...##",
      ".....##",
      ".....##",
      ".....##",
      ".......",
    ),
    maximize: pixelGlyph("#"),
    // The system menu, with Close in it.
    close: pixelGlyph(
      "###########",
      "...........",
      "###########",
      "...........",
      "###########",
      "...........",
      "###########",
      "...........",
    ),
  },
  themeSwitcher: {
    kind: `${box} ${focus} hover:bg-[#ffff55] active:bg-black active:text-white`,
    kindOpen: `border border-black bg-[#5555ff] text-white ${focus}`,
  },
  project: {
    title: "text-[17px]",
    label: "",
    image: "border border-black bg-white",
    pictureBar: "border border-black bg-[#ffff55] text-black",
    tag: `${box} text-[11px] tracking-[-0.2px]`,
    link: button,
    description: `${box} font-normal`,
    duration: box,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} hover:bg-[#ffff55]`,
    tabChosen: tab,
    page: "border border-black bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-black bg-[#55ff55] text-[14px] text-black",
    startButton:
      "border-r border-black bg-[#ffff55] text-black hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#5555ff]",
    startButtonOpen: "border-r border-black bg-[#5555ff] text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "border border-black bg-white text-black hover:bg-[#ffff55]",
    windowButtonActive: "border border-black bg-black text-white",
    windowCloseButton: "hover:text-[#ff5555]",
    tray: "border-l border-black bg-white text-black",
  },
  startMenu: {
    panel: "border border-black bg-[#ffff55] text-black",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-black hover:bg-[#5555ff] hover:text-white focus-visible:bg-[#5555ff] focus-visible:text-white focus-visible:outline-none",
    separator: "h-px bg-black",
  },
  icons: { files: iconFiles("Win1"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/win1.mp3" },
};
