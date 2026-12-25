import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "RISC OS 3".

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#004499] focus-visible:outline-offset-1";
const slab =
  "shadow-[inset_1px_1px_#ffffff,inset_2px_2px_#ffffff,inset_-1px_-1px_#777777,inset_-2px_-2px_#777777]";
const button = `border border-black bg-[#dddddd] text-black ${slab} enabled:hover:bg-[#eeeebb] enabled:active:shadow-[inset_2px_2px_#777777,inset_-2px_-2px_#ffffff] disabled:text-[#606060] ${focus}`;
const titleButton =
  "border-r border-black bg-[#bbbbbb] text-black hover:bg-[#dddddd] active:bg-[#999999] focus-visible:outline-2 focus-visible:outline-[#004499] focus-visible:outline-offset-[-3px]";
const field = "border border-black bg-white text-black";
const frame = "border border-black bg-[#dddddd]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "text-black shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000,inset_3px_3px_#ffffff,inset_-3px_0_#777777] focus-visible:outline-2 focus-visible:outline-[#004499] focus-visible:outline-offset-[-5px]";

export const riscOs: ThemeDefinition = {
  system: { name: "RISC OS 3", family: "other", year: 1992 },
  metrics: {
    ...usualMetrics,
    "--taskbar-gap": "8px",
    "--start-button-height": "34px",
    "--title-bar-height": "21px",
    // The space on the right equals the two buttons on the left.
    "--title-bar-padding": "0 44px 0 0",
    "--title-bar-gap": "0",
    "--title-button-width": "22px",
    "--title-button-height": "20px",
    "--button-height": "28px",
  },
  desktop: {
    background:
      "bg-[#777777] bg-[repeating-conic-gradient(#777777_0_25%,#808080_0_50%)] bg-size-[4px_4px]",
    text: "text-[13px] font-bold text-black [font-family:'Lucida_Console','DejaVu_Sans_Mono',Consolas,monospace]",
    iconImageSelected: "[filter:invert(1)]",
    iconLabel: "bg-[#dddddd] text-black",
    iconLabelSelected: "bg-black text-[#dddddd]",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar: "border-b border-black bg-[#eeeebb]",
    titleBarInactive: "border-b border-black bg-[#bbbbbb]",
    titleIcon: "hidden",
    title: "text-black",
    titleInactive: "text-black",
    content: "bg-[#dddddd] text-black",
    ghost: { kind: "outline", className: "border-2 border-dashed border-black" },
  },
  controls: {
    button,
    defaultButton: `${button} outline-3 outline-[#eeeebb] outline-offset-0`,
    windowButton: `${titleButton} order-first`,
    maximizeButton: "hidden",
    closeButton: `${titleButton} order-[-1]`,
    windowButtonInactive: "",
    textField: `${field} outline-none focus:shadow-[0_0_0_1px_#004499]`,
    status: field,
    statusError: "border border-black bg-white text-[#b00000]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border [&::-webkit-scrollbar-track]:border-r-0 [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[#999999] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-r-0 [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-[#dddddd] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/riscOs/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/riscOs/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#dddddd_#999999]`,
  },
  glyphs: {
    ...pixelGlyphs,
    // The back icon, which put a window behind the others.
    minimize: pixelGlyph(
      "########...",
      "########...",
      "########...",
      "###........",
      "###.#######",
      "###.#.....#",
      "###.#.....#",
      "###.#.....#",
      "....#.....#",
      "....#######",
    ),
    maximize: pixelGlyph("#"),
    close: pixelGlyph(
      ".##.....##.",
      "#..#...#..#",
      "#...#.#...#",
      ".#...#...#.",
      "..#.....#..",
      "..#.....#..",
      ".#...#...#.",
      "#...#.#...#",
      "#..#...#..#",
      ".##.....##.",
    ),
  },
  themeSwitcher: {
    kind: `border border-black bg-[#dddddd] text-black ${slab} hover:bg-[#eeeebb] active:shadow-[inset_2px_2px_#777777,inset_-2px_-2px_#ffffff] ${focus}`,
    kindOpen: `border border-black bg-black text-white ${focus}`,
  },
  project: {
    title: "text-[18px]",
    label: "text-[#004499]",
    image: "border border-black bg-[#999999]",
    pictureBar: "border border-black bg-[#bbbbbb] text-black",
    tag: "border border-black bg-[#eeeebb] text-[11px] tracking-[-0.2px] text-black",
    link: button,
    description: `${field} font-normal`,
    duration: "border border-black bg-white text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#bbbbbb] hover:bg-[#eeeebb]`,
    tabChosen: `${tab} bg-[#dddddd]`,
    page: "border border-black bg-[#dddddd] text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-black bg-[#dddddd] text-[14px] text-black shadow-[inset_0_1px_#ffffff]",
    startButton: `text-black hover:bg-[#eeeebb] ${focus}`,
    startButtonOpen: "bg-black text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:bg-[#eeeebb]",
    windowButtonActive: "bg-black text-white",
    windowCloseButton: "hover:text-[#dd0000]",
    tray: "text-black",
  },
  startMenu: {
    panel: "border border-black bg-white shadow-[3px_3px_#00000050]",
    bannerSide: "top",
    banner: "border-b border-black bg-[#bbbbbb] py-[4px] text-center text-[14px] text-black",
    list: "",
    item: "text-black hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-none",
    separator: "my-[4px] border-t border-dashed border-[#777777]",
  },
  icons: { files: iconFiles("riscOs"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/riscOs.mp3" },
};
