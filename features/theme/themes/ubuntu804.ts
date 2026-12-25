import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Ubuntu 8.04".

const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-[#4a3520] focus-visible:outline-offset-[-4px]";
const shape =
  "rounded-[4px] border bg-[linear-gradient(180deg,#fefdfb,#f0ebe4_50%,#ddd5cb)] text-[#1a1a1a] shadow-[inset_0_0_0_1px_#ffffff90] enabled:hover:bg-[linear-gradient(180deg,#ffffff,#f8f4ef_50%,#ebe3d9)] enabled:active:bg-[#cfc4b6] enabled:active:shadow-[inset_0_1px_3px_#00000050] disabled:text-[#606060]";
const button = `${shape} ${focus} border-[#9c8d7b]`;
const titleButton =
  "rounded-[4px] border border-[#6d3a10] bg-[linear-gradient(180deg,#cf8a50,#a45a22)] text-white shadow-[inset_0_0_0_1px_#ffffff40] focus-visible:outline-1 focus-visible:outline-white";
const field = "border border-[#9c8d7b] bg-white text-[#1a1a1a]";
const panelGrey = "bg-[linear-gradient(180deg,#f6f3ef,#e6e0d9_60%,#d9d2c9)]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[4px] text-[#1a1a1a] focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-[#4a3520] focus-visible:outline-offset-[-4px]";

export const ubuntu804: ThemeDefinition = {
  system: { name: "Ubuntu 8.04", family: "linux", year: 2008 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--start-button-height": "36px",
    "--start-menu-padding": "2px",
    "--start-menu-icon-size": "28px",
    "--window-padding": "0 4px 4px",
    "--title-bar-height": "26px",
    "--title-bar-margin": "0 -4px",
    "--title-bar-padding": "0 5px",
    "--title-bar-gap": "3px",
    "--button-height": "27px",
    "--button-min-width": "85px",
    "--field-height": "26px",
  },
  desktop: {
    background: "bg-[#7a3b12] bg-[url('/wallpapers/ubuntu804.svg')] bg-cover bg-center",
    text: "text-[12px] text-[#1a1a1a] [font-family:'DejaVu_Sans','Bitstream_Vera_Sans',Verdana,sans-serif]",
    iconImageSelected: "[filter:sepia(0.6)_brightness(0.9)]",
    iconLabel: "rounded-[3px] bg-[#3b1a05a6] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[3px] bg-[#9a5518] text-white",
  },
  window: {
    frame:
      "rounded-t-[7px] border border-[#5c300c] bg-[#efebe7] shadow-[inset_0_0_0_1px_#ffffff80,0_2px_8px_#00000060]",
    frameInactive:
      "rounded-t-[7px] border border-[#8a7f73] bg-[#efebe7] shadow-[inset_0_0_0_1px_#ffffff80,0_1px_4px_#00000040]",
    titleBar:
      "rounded-t-[6px] border-b border-[#6d3a10] bg-[linear-gradient(180deg,#b56a30,#a0581f_50%,#8f4c14)] shadow-[inset_0_1px_#e6b088]",
    titleBarInactive:
      "rounded-t-[6px] border-b border-[#a89d90] bg-[linear-gradient(180deg,#efe9e2,#ddd5cb)] shadow-[inset_0_1px_#ffffff]",
    // The space after the icon makes the left as wide as the three buttons on the right.
    titleIcon: "mr-[44px]",
    title: "text-[12px] font-bold text-white [text-shadow:0_1px_1px_#4d2606]",
    titleInactive: "text-[12px] font-bold text-[#5f564c]",
    content: "bg-[#efebe7] text-[#1a1a1a]",
    ghost: { kind: "translucent", className: "opacity-90" },
  },
  controls: {
    button,
    defaultButton: `${shape} ${focus} border-[#6d3a10] shadow-[0_0_0_1px_#c98a55]`,
    windowButton: `${titleButton} hover:brightness-115 active:brightness-85`,
    maximizeButton: `${titleButton} [&>svg]:opacity-50`,
    closeButton: `${titleButton} hover:brightness-115 active:brightness-85`,
    windowButtonInactive: "grayscale opacity-70 hover:filter-none focus-visible:filter-none",
    textField: `rounded-[3px] ${field} focus:border-[#b36a2e] focus:outline-1 focus:outline-[#b36a2e]`,
    status: "border border-[#9c8d7b] bg-[#fbf5e0] text-[#1a1a1a]",
    statusError: "border border-[#a52a2a] bg-[#fbeaea] text-[#8b1a1a]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#d3cbc1] [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#8a5a30] [&::-webkit-scrollbar-thumb]:bg-[linear-gradient(90deg,#f0c8a0,#d99a62)] [&::-webkit-scrollbar-button:single-button]:rounded-[3px] [&::-webkit-scrollbar-button:single-button]:border [&::-webkit-scrollbar-button:single-button]:border-[#9c8d7b] [&::-webkit-scrollbar-button:single-button]:bg-[#f0ebe4] [&::-webkit-scrollbar-button:single-button]:bg-center [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win10/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win10/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#d99a62_#d3cbc1]`,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 8, height: 8, path: "M0 6h8v2H0z", sharp: true },
    maximize: { width: 8, height: 8, path: "M0 0h8v8H0zM1 2v5h6V2z", sharp: true },
    close: {
      width: 8,
      height: 8,
      path: "M1.500 0L4 2.500 6.500 0 8 1.500 5.500 4 8 6.500 6.500 8 4 5.500 1.500 8 0 6.500 2.500 4 0 1.500z",
    },
  },
  themeSwitcher: {
    kind: `${button} hover:border-[#6d3a10]`,
    kindOpen: `rounded-[4px] border border-[#6d3a10] bg-[linear-gradient(180deg,#fbe3cb,#f2c79c)] text-[#1a1a1a] shadow-[inset_0_0_0_1px_#6d3a10,inset_0_2px_4px_1px_#00000040] ${focus}`,
  },
  project: {
    title: "text-[19px] font-bold",
    label: "font-bold",
    image: "border border-[#9c8d7b] bg-white",
    pictureBar: `rounded-[3px] border border-[#b5a898] ${panelGrey} text-[#1a1a1a]`,
    tag: "rounded-[3px] border border-[#c98a55] bg-[#fbe9d6] text-[#1a1a1a]",
    link: button,
    description: `${field} text-[13px]`,
    duration: "rounded-[3px] border border-[#b5a898] bg-[#f8f5f1] text-[#1a1a1a]",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[linear-gradient(180deg,#e9e3dc,#d9d1c7)] shadow-[inset_0_1px_#9c8d7b,inset_1px_0_#9c8d7b,inset_-1px_0_#9c8d7b] hover:bg-[linear-gradient(180deg,#f6f2ed,#e6dfd6)]`,
    tabChosen: `${tab} bg-[#f7f4f1] shadow-[inset_0_1px_#b5651d,inset_0_3px_#f0a860,inset_1px_0_#9c8d7b,inset_-1px_0_#9c8d7b]`,
    page: "border border-[#9c8d7b] bg-[#f7f4f1] text-[#1a1a1a]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: `border-b border-[#9c8d7b] ${panelGrey} text-[13px] text-[#1a1a1a]`,
    startButton: `rounded-[3px] hover:bg-[#ffffffa0] ${focus}`,
    startButtonOpen: "bg-[#9a5518] text-white",
    startLabel: "",
    separator: "h-[24px] w-[3px] flex-none border-l border-[#a89d90] shadow-[inset_1px_0_#ffffff]",
    windowButton: "rounded-[4px] border border-transparent text-[#1a1a1a] hover:bg-[#ffffffa0]",
    windowButtonActive:
      "rounded-[4px] border border-[#a89d90] bg-[#cdc3b7] text-[#1a1a1a] shadow-[inset_0_1px_2px_#00000040]",
    windowCloseButton: "hover:text-[#8b1a1a]",
    tray: "border-l border-[#a89d90] text-[#1a1a1a] shadow-[inset_1px_0_#ffffff]",
  },
  startMenu: {
    panel:
      "border border-[#8a7f73] bg-[#f9f7f5] text-[#1a1a1a] shadow-[2px_2px_5px_#00000050] text-[13px]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-[#1a1a1a] hover:bg-[linear-gradient(180deg,#b5692c,#8f4c14)] hover:text-white focus-visible:bg-[linear-gradient(180deg,#b5692c,#8f4c14)] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[3px] h-[2px] border-t border-[#cfc6bb] border-b border-b-white",
  },
  icons: { files: iconFiles("ubuntu804"), className: "" },
  sounds: { error: "/sounds/ubuntu804.mp3" },
};
