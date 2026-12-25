import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "OS X Yosemite".

const focus =
  "focus-visible:outline-3 focus-visible:outline-[#7fb0ee] focus-visible:outline-offset-1";
const shape = "rounded-[4px] border shadow-[0_1px_1px_#00000014] disabled:text-[#606060]";
const button = `${shape} ${focus} border-[#c4c4c4] border-b-[#a8a8a8] bg-white text-black enabled:active:bg-[#1a68d6] enabled:active:text-white`;
const light =
  "rounded-full border [&>svg]:opacity-0 [&>svg]:hover:opacity-100 focus-visible:[&>svg]:opacity-100";
const field = "border border-[#c0c0c0] bg-white text-black";

const tab =
  "border-b border-transparent bg-clip-padding first:rounded-l-[4px] last:rounded-r-[4px] focus-visible:outline-3 focus-visible:outline-[#7fb0ee] focus-visible:outline-offset-[-3px]";

export const macYosemite: ThemeDefinition = {
  system: { name: "OS X Yosemite", family: "macintosh", year: 2014 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-padding": "0 8px",
    "--taskbar-entry-height": "35px",
    "--taskbar-entry-width": "210px",
    "--start-button-height": "35px",
    "--start-button-padding": "0 12px 0 8px",
    "--start-icon-size": "26px",
    "--start-menu-padding": "5px 0",
    "--start-menu-item-padding": "5px 14px",
    "--start-menu-icon-size": "28px",
    "--window-content-padding": "14px",
    "--title-bar-height": "24px",
    // The space on the right equals the three buttons on the left, so the title is in the middle.
    "--title-bar-padding": "0 68px 0 8px",
    "--title-bar-gap": "8px",
    "--title-button-width": "12px",
    "--title-button-height": "12px",
    "--desktop-icon-size": "56px",
    "--button-height": "22px",
    "--field-height": "23px",
    "--version-tab-height": "24px",
    "--version-tab-padding": "0 14px",
    "--version-tab-gap": "0px",
    "--version-list-margin": "0 auto",
  },
  desktop: {
    background: "bg-[#5c7fae] bg-[url('/wallpapers/macYosemite.svg')] bg-cover bg-center",
    text: "text-[12px] text-black [font-family:'Helvetica_Neue',Helvetica,Arial,sans-serif]",
    iconImageSelected: "rounded-[6px] bg-[#00000040]",
    iconLabel: "rounded-[4px] bg-[#14284a99] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[4px] bg-[#1a68d6] text-white",
  },
  window: {
    frame:
      "overflow-hidden rounded-[5px] bg-[#ececec] shadow-[0_0_0_1px_#00000038,0_16px_40px_4px_#00000080]",
    frameInactive:
      "overflow-hidden rounded-[5px] bg-[#ececec] shadow-[0_0_0_1px_#00000028,0_6px_16px_#00000050]",
    titleBar: "border-b border-[#b1b1b1] bg-[linear-gradient(180deg,#ebebeb,#d5d5d5)]",
    titleBarInactive: "border-b border-[#d1d1d1] bg-[#f6f6f6]",
    titleIcon: "hidden",
    title: "text-[13px] text-[#3a3a3a]",
    titleInactive: "text-[13px] text-[#707070]",
    content: "bg-[#ececec] text-black",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `${shape} ${focus} border-[#1459bd] bg-[linear-gradient(180deg,#2a77dd,#0a62d0)] text-white enabled:active:brightness-85`,
    windowButton: `${light} ${focus} order-[-2] border-[#dfa123] bg-[#ffbd2e] text-[#6b4400]`,
    maximizeButton: "order-[-1] rounded-full border border-[#c2c2c2] bg-[#d6d6d6] [&>svg]:hidden",
    closeButton: `${light} ${focus} order-[-3] border-[#e0443e] bg-[#ff5f57] text-[#5c0a06]`,
    windowButtonInactive: "grayscale brightness-120 hover:filter-none focus-visible:filter-none",
    textField: `${field} focus:border-[#6fa5e8] focus:outline-3 focus:outline-[#8fbaf0]`,
    status: "rounded-[4px] border border-[#c0c0c0] bg-white text-black",
    statusError: "rounded-[4px] border border-[#d0413a] bg-white text-[#a8201a]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 8, height: 8, path: "M0 3.200h8v1.600H0z" },
    maximize: { width: 8, height: 8, path: "M0 0h6L0 6zM8 8H2l6-6z" },
    close: {
      width: 8,
      height: 8,
      path: "M1.200.1L4 2.900 6.800.1l1.100 1.100L5.100 4l2.800 2.800-1.100 1.100L4 5.100 1.200 7.900.1 6.800 2.900 4 .1 1.200z",
    },
  },
  themeSwitcher: {
    kind: `rounded-[5px] border border-[#cfcfcf] bg-white text-black hover:border-[#7fb0ee] active:bg-[#d3e2f6] ${focus}`,
    kindOpen: `rounded-[5px] border border-[#1459bd] bg-[#1a68d6] text-white ${focus}`,
  },
  project: {
    title: "text-[20px] font-light text-black",
    label: "text-[12px] font-bold text-[#4d4d4d]",
    image: "border border-[#c8c8c8] bg-white",
    pictureBar: "rounded-[4px] border border-[#cfcfcf] bg-[#f7f7f7] text-black",
    tag: "rounded-[4px] border border-[#b4d0f3] bg-[#dfebfb] text-black",
    link: button,
    description: `${field} text-[13px]`,
    duration: "rounded-[4px] border border-[#cfcfcf] bg-[#f7f7f7] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} bg-white text-black shadow-[inset_0_1px_#c4c4c4,inset_0_-1px_#a8a8a8,inset_1px_0_#c4c4c4,inset_-1px_0_#c4c4c4] hover:bg-[#f2f2f2]`,
    tabChosen: `${tab} bg-[#1a68d6] text-white shadow-[inset_0_0_0_1px_#1459bd]`,
    page: "rounded-[4px] border border-[#cfcfcf] bg-[#e6e6e6] text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "border-b border-[#b9bec6] bg-[#f0f2f5] text-[14px] text-black",
    startButton: "font-bold text-black focus-visible:outline-2 focus-visible:outline-[#1a68d6]",
    startButtonOpen: "bg-[#1a68d6] font-bold text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:bg-[#dde4ee]",
    windowButtonActive: "bg-[#1a68d6] text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel:
      "rounded-b-[6px] bg-[#f4f5f7] text-black shadow-[0_0_0_1px_#0000002b,0_8px_20px_#00000060]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-[13px] text-black hover:bg-[#1a68d6] hover:text-white focus-visible:bg-[#1a68d6] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[5px] h-[2px] bg-[#dcdde0]",
  },
  icons: { files: iconFiles("macYosemite"), className: "" },
  sounds: { error: "/sounds/macOsX.mp3" },
};
