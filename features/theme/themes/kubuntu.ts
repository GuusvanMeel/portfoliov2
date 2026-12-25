import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Kubuntu 24.04". KDE Plasma 5.27 with its own look, Breeze.

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#3daee9] focus-visible:outline-offset-1";
const button = `rounded-[3px] border border-[#bcbebf] bg-[linear-gradient(180deg,#fdfdfd,#f7f8f8)] text-[#232629] shadow-[0_1px_1px_#00000020] enabled:hover:border-[#3daee9] enabled:active:border-[#3daee9] enabled:active:bg-[#c3e4f6] disabled:text-[#606060] ${focus}`;
const titleButton = `rounded-full text-[#232629] ${focus}`;
const view = "rounded-[3px] border border-[#bcbebf] bg-white text-[#232629]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[3px] text-[#232629] focus-visible:outline-2 focus-visible:outline-[#3daee9] focus-visible:outline-offset-[-4px]";

export const kubuntu: ThemeDefinition = {
  system: { name: "Kubuntu 24.04", family: "linux", year: 2024 },
  metrics: {
    ...usualMetrics,
    "--taskbar-gap": "2px",
    "--taskbar-entry-height": "38px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "36px",
    "--start-button-padding": "0 8px",
    "--start-icon-size": "28px",
    "--start-menu-width": "250px",
    "--start-menu-padding": "6px",
    "--start-menu-item-padding": "5px 8px",
    "--title-bar-height": "30px",
    "--title-bar-padding": "0 6px",
    "--title-bar-gap": "5px",
    "--button-height": "30px",
    "--button-min-width": "80px",
    "--field-height": "30px",
  },
  desktop: {
    background: "bg-[#2563a8] bg-[url('/wallpapers/kubuntu.svg')] bg-cover bg-center",
    text: "text-[13px] text-[#232629] [font-family:'Noto_Sans','Open_Sans','Segoe_UI',sans-serif]",
    iconImageSelected: "[filter:brightness(1.1)]",
    iconLabel: "rounded-[3px] bg-[#0f2338a6] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[3px] bg-[#1f6f9c] text-white shadow-[inset_0_0_0_1px_#3daee9]",
  },
  window: {
    frame:
      "overflow-hidden rounded-t-[5px] bg-[#eff0f1] shadow-[0_0_0_1px_#0000003d,0_10px_30px_4px_#00000080]",
    frameInactive:
      "overflow-hidden rounded-t-[5px] bg-[#eff0f1] shadow-[0_0_0_1px_#0000002e,0_4px_14px_#00000055]",
    titleBar: "border-b border-[#bfc1c3] bg-[#dee0e2]",
    titleBarInactive: "border-b border-[#d3d5d6] bg-[#eff0f1]",
    // The space after the icon makes the left as wide as the three buttons on the right.
    titleIcon: "mr-[48px]",
    title: "text-[13px] text-[#232629]",
    titleInactive: "text-[13px] text-[#66696c]",
    content: "bg-[#eff0f1] text-[#232629]",
    ghost: { kind: "translucent", className: "opacity-75" },
  },
  controls: {
    button,
    defaultButton: `rounded-[3px] border border-[#3daee9] bg-[linear-gradient(180deg,#d6ecf8,#c7e5f5)] text-[#232629] shadow-[0_1px_1px_#00000020] enabled:hover:bg-[#bfe1f4] enabled:active:bg-[#a5d5ef] ${focus}`,
    windowButton: `${titleButton} hover:bg-[#232629] hover:text-[#eff0f1]`,
    maximizeButton: "text-[#232629] [&>svg]:opacity-35",
    closeButton: `${titleButton} hover:bg-[#c83c4c] hover:text-white`,
    windowButtonInactive: "opacity-60 hover:opacity-100 focus-visible:opacity-100",
    textField: `${view} outline-none hover:border-[#3daee9] focus:border-[#3daee9] focus:shadow-[0_0_0_1px_#3daee9]`,
    status: "rounded-[3px] border border-[#27ae60] bg-[#d4efdf] text-[#232629]",
    statusError: "rounded-[3px] border border-[#da4453] bg-[#f8dadd] text-[#7a1722]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 10, height: 10, path: "M.700 2L5 6.300 9.300 2l.7.700-5 5-5-5z" },
    maximize: { width: 10, height: 10, path: "M.700 7.700L5 3.400l4.300 4.300.7-.700-5-5-5 5z" },
    close: {
      width: 10,
      height: 10,
      path: "M1.700 1L5 4.300 8.300 1l.7.700L5.700 5 9 8.300l-.7.700L5 5.700 1.700 9 1 8.300 4.300 5 1 1.700z",
    },
  },
  themeSwitcher: {
    kind: `${view} hover:border-[#3daee9] hover:bg-[#e3f3fb] active:bg-[#c3e4f6] ${focus}`,
    kindOpen: `rounded-[3px] border border-[#1d7fb5] bg-[#b5dff4] text-[#232629] shadow-[inset_0_0_0_1px_#1d7fb5] ${focus}`,
  },
  project: {
    title: "text-[20px] text-[#232629]",
    label: "font-bold",
    image: view,
    pictureBar: "rounded-[3px] border border-[#c5c7c8] bg-[#e3e5e7] text-[#232629]",
    tag: "rounded-[3px] border border-[#3daee9] bg-[#d6ecf8] text-[#232629]",
    link: button,
    description: view,
    duration: "rounded-[3px] border border-[#c5c7c8] bg-[#fcfcfc] text-[#232629]",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#dfe1e2] shadow-[inset_0_1px_#bcbebf,inset_1px_0_#bcbebf,inset_-1px_0_#bcbebf] hover:bg-[#d2e8f4]`,
    tabChosen: `${tab} bg-[#fcfcfc] shadow-[inset_0_3px_#3daee9,inset_1px_0_#bcbebf,inset_-1px_0_#bcbebf]`,
    page: "border border-[#bcbebf] bg-[#fcfcfc] text-[#232629]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-[#c5c7c8] bg-[#eff0f1] text-[#232629]",
    startButton: `rounded-[3px] hover:bg-[#cfe8f5] ${focus} focus-visible:outline-offset-[-2px]`,
    startButtonOpen: "rounded-[3px] bg-[#b5dff4]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton: "bg-[#e0e2e4] shadow-[inset_0_2px_#b3b6b8] hover:bg-[#cfe8f5]",
    windowButtonActive: "bg-[#c3e4f6] text-[#232629] shadow-[inset_0_2px_#3daee9]",
    windowCloseButton: "hover:text-[#a3202f]",
    tray: "text-[#232629]",
  },
  startMenu: {
    panel:
      "mb-[2px] rounded-[5px] border border-[#c0c2c4] bg-[#eff0f1] text-[#232629] shadow-[0_4px_16px_#00000060]",
    bannerSide: "top",
    banner: "mb-[6px] border-b border-[#cfd1d2] px-[6px] pt-[2px] pb-[8px] text-[16px]",
    list: "",
    item: "rounded-[3px] border border-transparent text-[#232629] hover:border-[#3daee9] hover:bg-[#c3e4f6] focus-visible:border-[#3daee9] focus-visible:bg-[#c3e4f6] focus-visible:outline-none",
    separator: "my-[5px] h-px bg-[#cfd1d2]",
  },
  icons: { files: iconFiles("kubuntu"), className: "" },
  sounds: { error: "/sounds/kubuntu.mp3" },
};
