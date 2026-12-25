import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "BeOS R5".

const raised =
  "bg-[#d8d8d8] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#989898,0_0_0_1px_#606060]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-[#0000e5] focus-visible:outline-offset-1";
const button = `rounded-[3px] bg-[linear-gradient(180deg,#f8f8f8,#e0e0e0)] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#b8b8b8,0_0_0_1px_#606060] enabled:hover:brightness-104 enabled:active:bg-[linear-gradient(180deg,#808080,#a0a0a0)] disabled:text-[#606060] ${focus}`;
const titleButton =
  "text-[#00000090] hover:text-black focus-visible:outline-2 focus-visible:outline-[#0000e5] focus-visible:outline-offset-0";
const field =
  "bg-white text-black shadow-[inset_1px_1px_#989898,inset_-1px_-1px_#f0f0f0,0_0_0_1px_#b8b8b8]";
const page =
  "border border-[#606060] bg-[#d8d8d8] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#989898]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[8px] text-black shadow-[inset_0_1px_#606060,inset_1px_0_#606060,inset_-1px_0_#606060,inset_2px_2px_#ffffff,inset_-2px_0_#989898] focus-visible:outline-2 focus-visible:outline-[#0000e5] focus-visible:outline-offset-[-5px]";

export const beOs: ThemeDefinition = {
  system: { name: "BeOS R5", family: "other", year: 2000 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-entry-height": "32px",
    "--start-button-height": "32px",
    "--title-bar-height": "22px",
    // The yellow tab is not wider than it needs to be, and leaves the rest of the top open.
    "--title-bar-margin": "0 38% -1px 0",
    "--title-bar-padding": "0 6px",
    "--title-bar-gap": "8px",
    "--title-margin": "0 auto 0 0",
    "--title-button-width": "14px",
    "--title-button-height": "14px",
    "--button-height": "24px",
  },
  desktop: {
    background: "bg-[#336698]",
    text: "text-[12px] text-black [font-family:'Swis721_BT','Bitstream_Vera_Sans','DejaVu_Sans',Arial,sans-serif]",
    iconImageSelected: "[filter:brightness(0.6)]",
    iconLabel: "bg-[#2b5984] text-white",
    iconLabelSelected: "bg-black text-white",
  },
  window: {
    frame: "",
    frameInactive: "",
    titleBar:
      "z-1 border border-b-0 border-[#7d6300] bg-[linear-gradient(180deg,#ffe15a,#ffcb00_35%,#f0b800)] shadow-[inset_1px_1px_#fff0a8]",
    titleBarInactive:
      "z-1 border border-b-0 border-[#606060] bg-[linear-gradient(180deg,#f2f2f2,#e8e8e8_35%,#d8d8d8)] shadow-[inset_1px_1px_#ffffff]",
    titleIcon: "hidden",
    title: "font-bold text-black",
    titleInactive: "font-bold text-[#4b4b4b]",
    content: page,
    ghost: { kind: "translucent", className: "" },
  },
  controls: {
    button,
    defaultButton: `${button} outline-2 outline-[#606060] outline-offset-2 focus-visible:outline-offset-2`,
    windowButton: titleButton,
    maximizeButton: "hidden",
    closeButton: `${titleButton} order-first`,
    windowButtonInactive: "",
    textField: `${field} outline-none focus:shadow-[0_0_0_2px_#0000e5]`,
    status: field,
    statusError: "bg-white text-[#a01010] shadow-[0_0_0_1px_#a01010]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-[#989898] [&::-webkit-scrollbar-track]:bg-[#c0c0c0] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#989898] [&::-webkit-scrollbar-thumb]:bg-[#d8d8d8] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/beOs/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#b8b8b8] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/beOs/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/beOs/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#a8a8a8_#d8d8d8]`,
  },
  glyphs: {
    ...smoothGlyphs,
    // The zoom button: a small box over a larger one.
    minimize: {
      width: 14,
      height: 14,
      path: "M0 0h9v4h5v10H4V9H0zM1 1v7h3V4h4V1zM5 5v8h8V5z",
      sharp: true,
    },
    maximize: { width: 1, height: 1, path: "" },
    close: { width: 14, height: 14, path: "M0 0h14v14H0zM1 1v12h12V1z", sharp: true },
  },
  themeSwitcher: {
    kind: `${raised} hover:bg-[#e8e8e8] active:bg-[#c0c0c0] active:shadow-[inset_1px_1px_#989898,0_0_0_1px_#606060] ${focus}`,
    kindOpen: `bg-[#ffcb00] text-black shadow-[inset_1px_1px_#989898,0_0_0_1px_#606060] ${focus}`,
  },
  project: {
    title: "text-[20px] font-bold",
    label: "font-bold",
    image: "bg-[#989898] shadow-[0_0_0_1px_#606060]",
    pictureBar: "bg-[#e8e8e8] text-black shadow-[0_0_0_1px_#b8b8b8]",
    tag: "bg-[#e8e8e8] text-black shadow-[0_0_0_1px_#989898]",
    link: button,
    description: `${field} text-[13px]`,
    duration: "bg-[#e8e8e8] text-black shadow-[0_0_0_1px_#989898]",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#c0c0c0] hover:bg-[#cacaca]`,
    tabChosen: `${tab} bg-[#d8d8d8]`,
    page: "border border-[#606060] bg-[#d8d8d8] text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // The Deskbar is in the corner at the top.
    edge: "top",
    bar: "border-b border-[#606060] bg-[#d8d8d8] text-[13px] text-black shadow-[inset_0_1px_#ffffff,inset_0_-1px_#989898]",
    startButton: `${raised} font-bold hover:bg-[#e8e8e8] ${focus}`,
    startButtonOpen:
      "bg-[#989898] font-bold text-black shadow-[inset_1px_1px_#606060,0_0_0_1px_#606060]",
    startLabel: "",
    separator: "w-[4px] flex-none",
    windowButton: `${raised} hover:bg-[#e8e8e8]`,
    windowButtonActive: "bg-[#ffffff] font-bold text-black shadow-[0_0_0_1px_#606060]",
    windowCloseButton: "hover:text-[#b00000]",
    tray: "text-black",
  },
  startMenu: {
    panel: `${page} shadow-[2px_2px_4px_#00000060]`,
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-black hover:bg-[#989898] focus-visible:bg-[#989898] focus-visible:outline-none",
    separator: "my-[4px] h-[2px] border-t border-[#989898] border-b border-b-white",
  },
  icons: { files: iconFiles("beOs"), className: "" },
  sounds: { error: "/sounds/beOs.mp3" },
};
