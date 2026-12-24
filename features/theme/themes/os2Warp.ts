import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "OS/2 Warp 4".

const raised = "bg-[#cfcfcf] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#828282]";
const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const button = `border border-[#404040] ${raised} enabled:hover:bg-[#dadada] enabled:active:shadow-[inset_1px_1px_#828282,inset_-1px_-1px_#ffffff] disabled:text-[#505050] ${focus}`;
const titleButton =
  "bg-[#cfcfcf] text-[#404040] hover:text-black active:bg-[#ffffff] focus-visible:outline-1 focus-visible:outline-black focus-visible:outline-offset-[-3px]";
const sunken = "shadow-[inset_1px_1px_#828282,inset_-1px_-1px_#ffffff]";
const frame =
  "border border-[#404040] bg-[#cfcfcf] shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#828282]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[4px] text-black shadow-[inset_0_1px_#404040,inset_1px_0_#404040,inset_-1px_0_#404040,inset_2px_2px_#ffffff,inset_-2px_0_#828282] focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-5px]";

export const os2Warp: ThemeDefinition = {
  system: { name: "OS/2 Warp 4", family: "other", year: 1996 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--start-button-height": "32px",
    "--window-padding": "3px",
    "--title-bar-height": "20px",
    "--title-bar-padding": "0 0 0 2px",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 6px",
    "--title-button-height": "20px",
    "--button-height": "26px",
  },
  desktop: {
    background: "bg-[#0000aa] bg-[repeating-linear-gradient(135deg,#0000aa_0_3px,#0a0a9c_3px_6px)]",
    text: "text-[12px] text-black [font-family:'WarpSans',Tahoma,'DejaVu_Sans',Verdana,sans-serif]",
    iconImageSelected: "[filter:brightness(0.75)]",
    iconLabel: "bg-[#0000aa] text-white",
    iconLabelSelected: "bg-[#6f6f6f] text-white",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar: "bg-[#2800aa]",
    titleBarInactive: "bg-[#6f6f6f]",
    titleIcon: "",
    title: "font-bold text-white",
    titleInactive: "font-bold text-white",
    content: "bg-[#cfcfcf] text-black",
    ghost: { kind: "outline", className: "border-3 border-[#828282]" },
  },
  controls: {
    button,
    defaultButton: `${button} shadow-[0_0_0_1px_#000000,inset_1px_1px_#ffffff,inset_-1px_-1px_#828282]`,
    // In Warp 4 the close button is the first of the three.
    windowButton: `${titleButton} order-2`,
    maximizeButton: "order-3 bg-[#cfcfcf] text-[#404040] [&>svg]:opacity-50",
    closeButton: `${titleButton} order-1`,
    windowButtonInactive: "",
    textField: `bg-white text-black outline-none ${sunken} focus:shadow-[inset_1px_1px_#828282,0_0_0_1px_#2800aa]`,
    status: `bg-[#ffffcc] text-black ${sunken}`,
    statusError: `bg-white font-bold text-[#a00000] ${sunken}`,
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#a8a8a8] [&::-webkit-scrollbar-track]:shadow-[inset_1px_1px_#828282] [&::-webkit-scrollbar-thumb]:bg-[#cfcfcf] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/os2Warp/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#606060] [&::-webkit-scrollbar-button:single-button]:bg-[#cfcfcf] [&::-webkit-scrollbar-button:single-button]:shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#606060] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/os2Warp/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/os2Warp/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#cfcfcf_#a8a8a8]`,
  },
  glyphs: {
    ...pixelGlyphs,
    minimize: pixelGlyph("######", "#....#", "#....#", "#....#", "#....#", "######"),
    maximize: pixelGlyph(
      "##########",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "#........#",
      "##########",
    ),
    close: pixelGlyph(
      "##......##",
      "###....###",
      ".###..###.",
      "..######..",
      "...####...",
      "...####...",
      "..######..",
      ".###..###.",
      "###....###",
      "##......##",
    ),
  },
  themeSwitcher: {
    kind: `border border-[#404040] ${raised} hover:bg-[#dadada] active:shadow-[inset_1px_1px_#828282,inset_-1px_-1px_#ffffff] ${focus}`,
    kindOpen: `border border-[#404040] bg-[#2800aa] text-white ${focus} focus-visible:outline-white`,
  },
  project: {
    title: "text-[19px] font-bold",
    label: "font-bold text-[#2800aa]",
    image: `bg-[#828282] ${sunken}`,
    pictureBar: `border border-[#828282] ${raised}`,
    tag: `bg-[#cfcfcf] text-black ${sunken}`,
    link: button,
    description: `bg-white text-[13px] text-black ${sunken}`,
    duration: `bg-[#cfcfcf] text-black ${sunken}`,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#b4b4b4] hover:bg-[#c2c2c2]`,
    tabChosen: `${tab} bg-[#cfcfcf]`,
    page: "border border-[#404040] bg-[#cfcfcf] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#828282]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // The WarpCenter.
    edge: "top",
    bar: "border-b border-[#404040] bg-[#cfcfcf] text-[13px] text-black shadow-[inset_0_1px_#ffffff]",
    startButton: `font-bold text-black hover:bg-[#dadada] ${focus}`,
    startButtonOpen: "bg-[#6f6f6f] font-bold text-white",
    startLabel: "",
    separator: "h-[26px] w-[2px] flex-none border-l border-[#828282] shadow-[inset_1px_0_#ffffff]",
    windowButton: `${raised} hover:bg-[#dadada]`,
    windowButtonActive: "bg-[#2800aa] text-white",
    windowCloseButton: "hover:text-[#e00000]",
    tray: "text-black",
  },
  startMenu: {
    panel: `border border-[#404040] ${raised}`,
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-black hover:bg-[#6f6f6f] hover:text-white focus-visible:bg-[#6f6f6f] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[3px] h-[2px] border-t border-[#828282] border-b border-b-white",
  },
  icons: { files: iconFiles("os2Warp"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/os2Warp.mp3" },
};
