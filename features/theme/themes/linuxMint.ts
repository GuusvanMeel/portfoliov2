import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Linux Mint 22". The Cinnamon desktop with the look Mint-Y.

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#2a8a45] focus-visible:outline-offset-1";
const button = `rounded-[5px] border border-[#c4c4c4] bg-[#fafafa] text-[#303030] enabled:hover:bg-white enabled:active:border-[#247a3c] enabled:active:bg-[#247a3c] enabled:active:text-white disabled:text-[#606060] ${focus}`;
const titleButton = `rounded-full text-[#404040] ${focus}`;
const field = "rounded-[5px] border border-[#c4c4c4] bg-white text-[#303030]";

const tab =
  "text-[#303030] focus-visible:outline-2 focus-visible:outline-[#2a8a45] focus-visible:outline-offset-[-4px]";

export const linuxMint: ThemeDefinition = {
  system: { name: "Linux Mint 22", family: "linux", year: 2024 },
  metrics: {
    ...usualMetrics,
    "--taskbar-gap": "3px",
    "--taskbar-entry-height": "40px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "40px",
    "--start-button-padding": "0 10px",
    "--start-icon-size": "26px",
    "--start-menu-width": "260px",
    "--start-menu-padding": "8px",
    "--start-menu-item-padding": "5px 8px",
    "--title-bar-height": "32px",
    // The space on the left equals the three buttons on the right.
    "--title-bar-padding": "0 8px 0 80px",
    "--title-bar-gap": "6px",
    "--button-height": "28px",
    "--button-min-width": "85px",
    "--field-height": "29px",
    "--version-tab-height": "26px",
    "--version-tab-padding": "0 12px",
    "--version-tab-gap": "0px",
    "--version-list-margin": "0 5px",
  },
  desktop: {
    background: "bg-[#22303a] bg-[url('/wallpapers/linuxMint.svg')] bg-cover bg-center",
    text: "text-[13px] text-[#303030] [font-family:Ubuntu,'Noto_Sans','Segoe_UI',sans-serif]",
    iconImageSelected: "[filter:brightness(0.85)]",
    iconLabel: "rounded-[4px] bg-[#0d181ea6] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[4px] bg-[#247a3c] text-white",
  },
  window: {
    frame:
      "overflow-hidden rounded-t-[9px] bg-[#f0f0f0] shadow-[0_0_0_1px_#0000004d,0_8px_24px_3px_#00000080]",
    frameInactive:
      "overflow-hidden rounded-t-[9px] bg-[#f0f0f0] shadow-[0_0_0_1px_#00000033,0_4px_12px_#00000055]",
    titleBar: "border-b border-[#c2c2c2] bg-[#dadada] shadow-[inset_0_1px_#eeeeee]",
    titleBarInactive: "border-b border-[#d6d6d6] bg-[#ececec]",
    titleIcon: "hidden",
    title: "text-[13px] font-bold text-[#404040]",
    titleInactive: "text-[13px] font-bold text-[#6a6a6a]",
    content: "bg-[#f0f0f0] text-[#303030]",
    ghost: { kind: "translucent", className: "opacity-90" },
  },
  controls: {
    button,
    defaultButton: `rounded-[5px] border border-[#1d6632] bg-[#247a3c] text-white enabled:hover:bg-[#2a8545] enabled:active:bg-[#1d6632] ${focus}`,
    windowButton: `${titleButton} hover:bg-[#c2c2c2]`,
    maximizeButton: "text-[#404040] [&>svg]:opacity-35",
    closeButton: `rounded-full bg-[#2f8f4a] text-white hover:bg-[#37a556] active:bg-[#247a3c] ${focus}`,
    windowButtonInactive: "opacity-60 grayscale hover:opacity-100 hover:filter-none",
    textField: `${field} outline-none focus:border-[#2f8f4a] focus:shadow-[0_0_0_1px_#2f8f4a]`,
    status: "rounded-[5px] border border-[#2f8f4a] bg-[#e2f2e6] text-[#1d4a2a]",
    statusError: "rounded-[5px] border border-[#c0392b] bg-[#fbe6e4] text-[#8a1f14]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 8, height: 8, path: "M0 6h8v1.500H0z" },
    maximize: { width: 8, height: 8, path: "M0 0h8v8H0zM1.300 1.300v5.400h5.400V1.300z" },
    close: {
      width: 8,
      height: 8,
      path: "M1.100 0L4 2.900 6.900 0 8 1.100 5.100 4 8 6.900 6.900 8 4 5.100 1.100 8 0 6.900 2.900 4 0 1.100z",
    },
  },
  themeSwitcher: {
    kind: `${field} hover:border-[#2f8f4a] active:bg-[#d3e8d9] ${focus}`,
    kindOpen: `rounded-[5px] border border-[#1d6632] bg-[#247a3c] text-white ${focus}`,
  },
  project: {
    title: "text-[20px] font-bold",
    label: "font-bold",
    image: "rounded-[5px] border border-[#c4c4c4] bg-white",
    pictureBar: "rounded-[5px] border border-[#c9c9c9] bg-[#e4e4e4] text-[#303030]",
    tag: "rounded-[5px] border border-[#8fc49d] bg-[#e2f2e6] text-[#1d4a2a]",
    link: button,
    description: field,
    duration: "rounded-[5px] border border-[#c9c9c9] bg-[#fafafa] text-[#303030]",
  },
  versions: {
    row: "rounded-t-[5px] bg-[#e2e2e2] shadow-[inset_0_0_0_1px_#cccccc]",
    tab: `${tab} hover:shadow-[inset_0_-3px_#a8a8a8]`,
    tabChosen: `${tab} bg-[#fafafa] shadow-[inset_0_-3px_#2a8a45,inset_1px_0_#cccccc,inset_-1px_0_#cccccc]`,
    page: "rounded-b-[5px] border border-[#cccccc] bg-[#fafafa] text-[#303030]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "bg-[#2b2b2f] text-[#eaeaea]",
    startButton:
      "hover:bg-[#434348] focus-visible:outline-2 focus-visible:outline-[#6cc484] focus-visible:outline-offset-[-3px]",
    startButtonOpen: "bg-[#4a4a50]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton: "text-[#eaeaea] shadow-[inset_0_-2px_#7c7c82] hover:bg-[#434348]",
    windowButtonActive: "bg-[#4a4a50] text-white shadow-[inset_0_-3px_#5cbf78]",
    windowCloseButton: "hover:text-[#ff9d92]",
    tray: "text-[#eaeaea]",
  },
  startMenu: {
    panel:
      "mb-[3px] rounded-[9px] bg-[#2f2f33] text-[#eaeaea] shadow-[0_0_0_1px_#00000080,0_6px_18px_#00000080]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "rounded-[5px] text-[#eaeaea] hover:bg-[#247a3c] hover:text-white focus-visible:bg-[#247a3c] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[5px] h-px bg-[#4d4d53]",
  },
  icons: { files: iconFiles("linuxMint"), className: "" },
  sounds: { error: "/sounds/linuxMint.mp3" },
};
