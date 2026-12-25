import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Atari TOS". The GEM desktop in white, black and green.

const focus =
  "focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-2";
const box = "border border-black bg-white text-black";
const button = `${box} ${focus} enabled:hover:bg-black enabled:hover:text-white disabled:text-[#606060]`;
const titleButton =
  "border-black bg-white text-black hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const frame = "border border-black bg-white outline-1 outline-black outline-offset-1";
const inverted =
  "text-black hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-none";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000] focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";

export const atariTos: ThemeDefinition = {
  system: { name: "Atari TOS", family: "other", year: 1985 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-padding": "0 8px",
    "--taskbar-entry-height": "35px",
    "--start-button-height": "35px",
    "--start-menu-padding": "2px",
    "--title-bar-height": "20px",
    "--title-bar-padding": "0",
    "--title-bar-gap": "0",
    "--title-button-width": "20px",
    "--title-button-height": "19px",
    "--button-height": "22px",
  },
  desktop: {
    background: "bg-[#00e000]",
    text: "text-[13px] font-bold text-black [font-family:'Atari_Classic','Lucida_Console','DejaVu_Sans_Mono',Consolas,monospace]",
    iconImageSelected: "[filter:invert(1)]",
    iconLabel: "bg-white text-black",
    iconLabelSelected: "bg-black text-white",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar:
      "border-b border-black bg-[repeating-linear-gradient(180deg,#ffffff_0_2px,#000000_2px_3px)]",
    titleBarInactive: "border-b border-black bg-white",
    titleIcon: "hidden",
    title: "bg-white px-[8px] leading-[19px] text-black",
    titleInactive: "bg-white px-[8px] leading-[19px] text-black",
    content: "bg-white text-black",
    ghost: { kind: "outline", className: "border-2 border-dotted border-black" },
  },
  controls: {
    button,
    defaultButton: `${button} shadow-[0_0_0_2px_#000000]`,
    windowButton: `${titleButton} border-l`,
    maximizeButton: "hidden",
    closeButton: `${titleButton} order-first border-r`,
    windowButtonInactive: "",
    textField: `${box} outline-none focus:shadow-[0_0_0_1px_#000000]`,
    status: box,
    statusError: "border-2 border-black bg-white text-[#b00000]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[conic-gradient(#ffffff_25%,#000000_0_50%,#ffffff_0_75%,#000000_0)] [&::-webkit-scrollbar-track]:bg-size-[2px_2px] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-r-0 [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-white [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/atariTos/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/atariTos/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#000000_#ffffff]`,
  },
  glyphs: {
    ...pixelGlyphs,
    minimize: pixelGlyph(
      "...........",
      "...........",
      "...........",
      "...........",
      "###########",
      "###########",
      ".#########.",
      "..#######..",
      "...#####...",
      "....###....",
      ".....#.....",
    ),
    maximize: pixelGlyph("#"),
    // The bow tie.
    close: pixelGlyph(
      "##......##.",
      "###....###.",
      "####..####.",
      "##.####.##.",
      "##..##..##.",
      "##.####.##.",
      "####..####.",
      "###....###.",
      "##......##.",
    ),
  },
  themeSwitcher: {
    kind: `${box} hover:bg-[#b8f5b8] active:bg-black active:text-white ${focus}`,
    kindOpen: `border border-black bg-black text-white ${focus}`,
  },
  project: {
    title: "text-[18px]",
    label: "underline",
    image: "border border-black bg-[#00e000]",
    pictureBar: box,
    tag: `${box} text-[11px] tracking-[-0.2px]`,
    link: button,
    description: `${box} font-normal`,
    duration: box,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-white text-black hover:bg-black hover:text-white`,
    tabChosen: `${tab} bg-white text-black`,
    page: "border border-black bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "border-b border-black bg-white text-[14px] text-black",
    startButton: inverted,
    startButtonOpen: "bg-black text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:bg-[#b8f5b8]",
    windowButtonActive: "bg-black text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel: "border border-black bg-white",
    bannerSide: "none",
    banner: "",
    list: "",
    item: inverted,
    separator: "my-[4px] border-t-2 border-dashed border-[#808080]",
  },
  icons: { files: iconFiles("atariTos"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/atariTos.mp3" },
};
