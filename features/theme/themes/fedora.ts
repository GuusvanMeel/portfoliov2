import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Fedora 40". GNOME 46 with its own look, Adwaita.

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#1c71d8] focus-visible:outline-offset-1";
const button = `rounded-[7px] bg-[#e2e2e2] font-bold text-[#2e2e2e] enabled:hover:bg-[#d8d8d8] enabled:active:bg-[#c2c2c2] disabled:text-[#606060] ${focus}`;
const titleButton = `rounded-full bg-[#dcdcdc] text-[#2e2e2e] ${focus}`;
const card =
  "rounded-[10px] bg-white text-[#2e2e2e] shadow-[0_0_0_1px_#0000001c,0_1px_3px_#00000014]";

const tab =
  "text-[#2e2e2e] focus-visible:outline-2 focus-visible:outline-[#1c71d8] focus-visible:outline-offset-[-4px]";

export const fedora: ThemeDefinition = {
  system: { name: "Fedora 40", family: "linux", year: 2024 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--start-button-height": "32px",
    "--start-button-padding": "0 14px 0 10px",
    "--start-icon-size": "20px",
    "--start-menu-padding": "6px",
    "--start-menu-item-padding": "6px 10px",
    "--start-menu-width": "240px",
    "--window-content-padding": "12px",
    "--title-bar-height": "32px",
    // The space on the left equals the two buttons on the right.
    "--title-bar-padding": "0 7px 0 59px",
    "--title-bar-gap": "6px",
    "--title-button-width": "20px",
    "--title-button-height": "20px",
    "--desktop-icon-size": "56px",
    "--button-height": "32px",
    "--button-min-width": "90px",
    "--field-height": "32px",
    "--version-tab-height": "27px",
    "--version-tab-padding": "0 13px",
    "--version-tab-gap": "2px",
    "--version-list-margin": "0 6px",
  },
  desktop: {
    background: "bg-[#2a4a8f] bg-[url('/wallpapers/fedora.svg')] bg-cover bg-center",
    text: "text-[13px] text-[#2e2e2e] [font-family:Cantarell,'Noto_Sans','Segoe_UI',sans-serif]",
    iconImageSelected: "rounded-[8px] bg-[#ffffff33]",
    iconLabel: "rounded-[6px] bg-[#0e1f45a6] text-white",
    iconLabelSelected: "rounded-[6px] bg-[#1c71d8] text-white",
  },
  window: {
    frame:
      "overflow-hidden rounded-[12px] bg-[#fafafa] shadow-[0_0_0_1px_#00000024,0_8px_28px_4px_#00000066]",
    frameInactive:
      "overflow-hidden rounded-[12px] bg-[#fafafa] shadow-[0_0_0_1px_#00000020,0_3px_12px_#00000040]",
    titleBar: "bg-[#ebebeb] shadow-[inset_0_-1px_#0000001f]",
    titleBarInactive: "bg-[#fafafa] shadow-[inset_0_-1px_#00000012]",
    titleIcon: "hidden",
    title: "text-[13px] font-bold text-[#2e2e2e]",
    titleInactive: "text-[13px] font-bold text-[#6e6e6e]",
    content: "bg-[#fafafa] text-[#2e2e2e]",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `rounded-[7px] bg-[#1c71d8] font-bold text-white enabled:hover:bg-[#1a69c9] enabled:active:bg-[#1559ab] ${focus}`,
    windowButton: `${titleButton} hover:bg-[#cfcfcf] active:bg-[#bdbdbd]`,
    maximizeButton: "hidden",
    closeButton: `${titleButton} hover:bg-[#cfcfcf] active:bg-[#bdbdbd]`,
    windowButtonInactive: "opacity-60 hover:opacity-100 focus-visible:opacity-100",
    textField:
      "rounded-[7px] bg-[#e8e8e8] text-[#2e2e2e] outline-none hover:bg-[#e2e2e2] focus:shadow-[inset_0_0_0_2px_#3584e4]",
    status: "rounded-[7px] bg-[#dcefe2] text-[#1b4a2a]",
    statusError: "rounded-[7px] bg-[#f7dde0] text-[#8f1420]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 8, height: 8, path: "M0 6h8v1.600H0z" },
    maximize: { width: 1, height: 1, path: "" },
    close: {
      width: 8,
      height: 8,
      path: "M1.100 0L4 2.900 6.900 0 8 1.100 5.100 4 8 6.900 6.900 8 4 5.100 1.100 8 0 6.900 2.900 4 0 1.100z",
    },
  },
  themeSwitcher: {
    kind: `${card} hover:bg-[#f2f2f2] active:bg-[#dedede] ${focus}`,
    kindOpen: `rounded-[10px] bg-[#dce9fa] text-[#2e2e2e] shadow-[inset_0_0_0_2px_#1c71d8] ${focus}`,
  },
  project: {
    title: "text-[21px] font-bold",
    label: "font-bold text-[#565656]",
    image: "rounded-[10px] bg-[#ebebeb]",
    pictureBar: card,
    tag: "rounded-full bg-[#dce9fa] text-[#1a4f94]",
    link: button,
    description: card,
    duration: "rounded-full bg-[#e8e8e8] text-[#2e2e2e]",
  },
  versions: {
    row: "rounded-t-[8px] bg-[#ebebeb]",
    tab: `${tab} hover:shadow-[inset_0_-4px_#b0b0b0]`,
    tabChosen: `${tab} shadow-[inset_0_-4px_#1c71d8]`,
    page: "rounded-b-[8px] border border-[#d5d5d5] bg-white text-[#2e2e2e]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "bg-[#000000] font-bold text-[#f2f2f2]",
    startButton:
      "rounded-full hover:bg-[#2c2c2c] focus-visible:outline-2 focus-visible:outline-[#62a0ea] focus-visible:outline-offset-[-2px]",
    startButtonOpen: "rounded-full bg-[#3d3d3d]",
    startLabel: "",
    separator: "hidden",
    windowButton: "rounded-full text-[#f2f2f2] hover:bg-[#2c2c2c]",
    windowButtonActive: "rounded-full bg-[#3d3d3d] text-white",
    windowCloseButton: "rounded-full hover:text-[#ff9d97]",
    tray: "text-[#f2f2f2]",
  },
  startMenu: {
    panel:
      "mt-[4px] rounded-[16px] bg-[#363636] font-normal text-white shadow-[0_0_0_1px_#ffffff1a,0_8px_24px_#00000080]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "rounded-[10px] text-white hover:bg-[#4b4b4b] focus-visible:bg-[#4b4b4b] focus-visible:outline-2 focus-visible:outline-[#62a0ea] focus-visible:outline-offset-[-2px]",
    separator: "mx-[10px] my-[5px] h-px bg-[#555555]",
  },
  icons: { files: iconFiles("fedora"), className: "" },
  sounds: { error: "/sounds/fedora.mp3" },
};
