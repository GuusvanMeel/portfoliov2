import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "NeXTSTEP 3.3". Four greys, and colour only in the pictures.

const raised =
  "text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#000000,inset_-2px_-2px_#555555]";
const pressed =
  "enabled:active:bg-white enabled:active:shadow-[inset_1px_1px_#000000,inset_-1px_-1px_#ffffff]";
const focus = "focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-1";
const button = `bg-[#aaaaaa] ${raised} ${pressed} disabled:text-[#404040] ${focus}`;
const titleButton =
  "bg-[#aaaaaa] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#555555] active:bg-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-0";
const sunken = "shadow-[inset_1px_1px_#555555,inset_2px_2px_#000000,inset_-1px_-1px_#ffffff]";
const etched = "shadow-[inset_1px_1px_#555555,inset_-1px_-1px_#ffffff]";
const frame = "border border-black bg-[#aaaaaa]";

const tab =
  "relative isolate text-black shadow-[inset_0_1px_#ffffff] before:absolute before:inset-y-0 before:left-[-9px] before:-z-1 before:w-[14px] before:origin-bottom before:skew-x-[-20deg] before:border-t before:border-l before:border-white before:bg-inherit after:absolute after:inset-y-0 after:right-[-9px] after:-z-1 after:w-[14px] after:origin-bottom after:skew-x-[20deg] after:border-t after:border-r after:border-t-white after:border-r-black after:bg-inherit focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-3px]";

export const nextStep: ThemeDefinition = {
  system: { name: "NeXTSTEP 3.3", family: "other", year: 1995 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0",
    "--taskbar-gap": "0",
    "--taskbar-entry-height": "40px",
    "--taskbar-entry-width": "180px",
    "--taskbar-icon-size": "28px",
    "--start-button-height": "40px",
    "--start-button-padding": "0 12px 0 8px",
    "--start-icon-size": "32px",
    "--start-menu-width": "210px",
    "--start-menu-padding": "1px",
    "--start-menu-item-padding": "3px 8px",
    "--start-menu-icon-size": "28px",
    "--title-bar-height": "22px",
    "--title-bar-padding": "0 3px",
    "--title-button-width": "15px",
    "--title-button-height": "15px",
    "--field-height": "22px",
    "--version-tab-height": "23px",
    "--version-tab-padding": "0 5px",
    "--version-tab-gap": "15px",
    "--version-list-margin": "0 11px",
  },
  desktop: {
    background: "bg-[#555577]",
    text: "text-[12px] text-black [font-family:Helvetica,Arial,sans-serif]",
    iconImageSelected: "bg-white",
    iconLabel: "bg-[#555577] text-white",
    iconLabelSelected: "bg-white text-black",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar: "border-b border-black bg-black shadow-[inset_1px_1px_#777777]",
    titleBarInactive:
      "border-b border-black bg-[#aaaaaa] shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#555555]",
    titleIcon: "hidden",
    title: "font-bold text-white",
    titleInactive: "font-bold text-black",
    content: "bg-[#aaaaaa] text-black",
    ghost: { kind: "translucent", className: "" },
  },
  controls: {
    button,
    defaultButton: `${button} font-bold`,
    windowButton: `${titleButton} order-first`,
    maximizeButton: "hidden",
    closeButton: titleButton,
    windowButtonInactive: "",
    textField: `bg-white text-black outline-none ${sunken} focus:shadow-[inset_0_0_0_2px_#000000]`,
    status: `bg-[#aaaaaa] text-black ${etched}`,
    statusError: `bg-white font-bold text-[#8b0000] ${sunken}`,
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[conic-gradient(#aaaaaa_25%,#555555_0_50%,#aaaaaa_0_75%,#555555_0)] [&::-webkit-scrollbar-track]:bg-size-[2px_2px] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/nextStep/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-[#aaaaaa] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#000000,inset_-2px_-2px_#555555] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/nextStep/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/nextStep/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#aaaaaa_#555555]`,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 7, height: 7, path: "M0 0h7v7H0zM1 2v4h5V2z", sharp: true },
    maximize: { width: 1, height: 1, path: "" },
    close: {
      width: 7,
      height: 7,
      path: "M1.200 0L3.500 2.300 5.800 0 7 1.200 4.700 3.500 7 5.800 5.800 7 3.500 4.700 1.200 7 0 5.800 2.300 3.500 0 1.200z",
    },
  },
  themeSwitcher: {
    kind: `bg-[#aaaaaa] ${raised} hover:bg-[#b8b8b8] active:bg-white active:shadow-[inset_1px_1px_#000000,inset_-1px_-1px_#ffffff] ${focus}`,
    kindOpen: `bg-white text-black shadow-[inset_1px_1px_#000000,inset_-1px_-1px_#ffffff,inset_2px_2px_#555555] ${focus}`,
  },
  project: {
    title: "text-[20px] font-bold",
    label: "font-bold",
    image: `bg-[#555555] ${etched}`,
    pictureBar: `bg-[#aaaaaa] ${raised}`,
    tag: `bg-[#aaaaaa] text-black ${etched}`,
    link: button,
    description: `bg-white text-[13px] text-black ${sunken}`,
    duration: `bg-[#aaaaaa] text-black ${etched}`,
  },
  versions: {
    row: "",
    tab: `${tab} border-b border-transparent bg-[#8e8e8e] bg-clip-padding hover:bg-[#9b9b9b]`,
    tabChosen: `${tab} z-1 bg-[#aaaaaa]`,
    page: "bg-[#aaaaaa] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#000000]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // Small windows stood in a row at the bottom.
    edge: "bottom",
    bar: "bg-[#555577] text-[13px] text-white",
    startButton: `bg-[#aaaaaa] ${raised} font-bold hover:bg-[#b8b8b8] ${focus} focus-visible:outline-offset-[-4px]`,
    startButtonOpen:
      "bg-white font-bold text-black shadow-[inset_1px_1px_#000000,inset_-1px_-1px_#ffffff]",
    startLabel: "",
    separator: "w-[8px] flex-none",
    windowButton: `bg-[#aaaaaa] ${raised} hover:bg-[#b8b8b8]`,
    windowButtonActive: "bg-black text-white shadow-[inset_1px_1px_#777777]",
    windowCloseButton: "",
    tray: "text-white",
  },
  startMenu: {
    panel: "bg-black",
    bannerSide: "top",
    banner:
      "bg-black px-[8px] py-[4px] text-[13px] font-bold text-white shadow-[inset_1px_1px_#777777]",
    list: "",
    item: `bg-[#aaaaaa] ${raised} hover:bg-white focus-visible:bg-white focus-visible:outline-none`,
    separator: "hidden",
  },
  icons: { files: iconFiles("nextStep"), className: "" },
  sounds: { error: "/sounds/nextStep.mp3" },
};
