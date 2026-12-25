import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  thinWindowGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 10".

const focus =
  "focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-3px]";
const buttonShape =
  "border bg-[#e1e1e1] text-black enabled:hover:border-[#0078d7] enabled:hover:bg-[#e5f1fb] enabled:active:border-[#005499] enabled:active:bg-[#cce4f7] disabled:text-[#606060]";
const button = `${buttonShape} ${focus} border-[#adadad]`;
const titleButton =
  "hover:bg-[#e5e5e5] active:bg-[#cacacb] focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const field = "border border-[#7a7a7a] bg-white text-black";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "text-black focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-3px]";

export const win10: ThemeDefinition = {
  system: { name: "Windows 10", family: "windows", year: 2015 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0",
    "--taskbar-gap": "1px",
    "--taskbar-entry-height": "40px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "40px",
    "--start-button-padding": "0 14px",
    "--start-icon-size": "20px",
    "--start-menu-width": "270px",
    "--start-menu-padding": "6px 0",
    "--start-menu-item-padding": "5px 12px",
    "--window-content-padding": "12px",
    "--title-bar-height": "30px",
    "--title-bar-padding": "0 0 0 8px",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 6px",
    "--title-button-width": "46px",
    "--title-button-height": "30px",
    "--button-height": "23px",
    "--field-height": "24px",
  },
  desktop: {
    background: "bg-[#0a4a8c] bg-[url('/wallpapers/Win10.svg')] bg-cover bg-center",
    text: "text-[12px] text-black [font-family:'Segoe_UI',Tahoma,'Noto_Sans',sans-serif]",
    iconImageSelected: "[filter:brightness(1.1)]",
    iconLabel: "bg-[#04203f99] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "bg-[#2b5f94] text-white shadow-[inset_0_0_0_1px_#8fb8df]",
  },
  window: {
    frame: "border border-[#0078d7] bg-white shadow-[0_4px_18px_2px_#00000070]",
    frameInactive: "border border-[#9a9a9a] bg-white shadow-[0_2px_10px_#00000050]",
    titleBar: "",
    titleBarInactive: "",
    titleIcon: "",
    title: "text-black",
    titleInactive: "text-[#6d6d6d]",
    content: "bg-white text-black",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `${buttonShape} ${focus} border-[#0078d7] shadow-[inset_0_0_0_1px_#0078d7]`,
    windowButton: `${titleButton} text-black`,
    maximizeButton: "text-black [&>svg]:opacity-35",
    closeButton: `text-black hover:bg-[#e81123] hover:text-white active:bg-[#f1707a] focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-4px]`,
    windowButtonInactive: "opacity-60 hover:opacity-100 focus-visible:opacity-100",
    textField: `${field} hover:border-black focus:border-[#0078d7] focus:outline-1 focus:outline-[#0078d7]`,
    status: "border border-[#cccccc] bg-[#f2f2f2] text-black",
    statusError: "border border-[#e81123] bg-white text-[#a80000]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#f0f0f0] [&::-webkit-scrollbar-thumb]:border-x [&::-webkit-scrollbar-thumb]:border-[#f0f0f0] [&::-webkit-scrollbar-thumb]:bg-[#cdcdcd] [&::-webkit-scrollbar-thumb]:hover:bg-[#a6a6a6] [&::-webkit-scrollbar-button:single-button]:bg-[#f0f0f0] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win10/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win10/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#cdcdcd_#f0f0f0]`,
  },
  glyphs: { ...smoothGlyphs, ...thinWindowGlyphs },
  themeSwitcher: {
    kind: `border-2 border-transparent bg-[#f2f2f2] text-black hover:border-[#a6a6a6] active:bg-[#cccccc] ${focus}`,
    kindOpen: `border-2 border-[#0078d7] bg-[#cce8ff] text-black shadow-[inset_0_0_0_1px_#0078d7] ${focus}`,
  },
  project: {
    title: "text-[21px] font-semibold text-black",
    label: "text-[13px] font-semibold text-black",
    image: "bg-[#f2f2f2]",
    pictureBar: "bg-[#e6e6e6] text-black",
    tag: "bg-[#0067b8] text-white",
    link: button,
    description: `${field} text-[13px]`,
    duration: "bg-[#e6e6e6] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#f0f0f0] shadow-[inset_0_1px_#d9d9d9,inset_1px_0_#d9d9d9,inset_-1px_0_#d9d9d9] hover:bg-[#d8eaf9] hover:shadow-[inset_0_1px_#7ab8e8,inset_1px_0_#7ab8e8,inset_-1px_0_#7ab8e8]`,
    tabChosen: `${tab} bg-white shadow-[inset_0_1px_#d9d9d9,inset_1px_0_#d9d9d9,inset_-1px_0_#d9d9d9]`,
    page: "border border-[#d9d9d9] bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "bg-[#101010] text-white",
    startButton:
      "hover:bg-[#2b2b2b] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[-3px]",
    startButtonOpen: "bg-[#3a3a3a]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton: "text-white shadow-[inset_0_-2px_#76b9ed] hover:bg-[#2b2b2b]",
    windowButtonActive: "bg-[#333333] text-white shadow-[inset_0_-3px_#76b9ed]",
    windowCloseButton: "hover:bg-[#e81123]",
    tray: "text-white",
  },
  startMenu: {
    panel: "bg-[#1f1f1f] text-white shadow-[0_0_10px_#00000080]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-white hover:bg-[#3d3d3d] focus-visible:bg-[#3d3d3d] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[-2px]",
    separator: "mx-[12px] my-[5px] h-px bg-[#4a4a4a]",
  },
  icons: { files: iconFiles("Win10"), className: "" },
  sounds: { error: "/sounds/win10.mp3" },
};
