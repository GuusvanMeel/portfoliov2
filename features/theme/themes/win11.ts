import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  thinWindowGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 11".

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#1a1a1a] focus-visible:outline-offset-1";
const button = `rounded-[4px] border border-[#d1d1d1] border-b-[#b8b8b8] bg-[#fdfdfd] text-[#1a1a1a] enabled:hover:bg-[#f5f5f5] enabled:active:bg-[#f0f0f0] enabled:active:text-[#5d5d5d] disabled:text-[#606060] ${focus}`;
const titleButton =
  "text-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-[#1a1a1a] focus-visible:outline-offset-[-4px]";
const card = "rounded-[4px] border border-[#e5e5e5] bg-[#fbfbfb] text-[#1a1a1a]";

const tab =
  "rounded-t-[7px] border-b border-transparent bg-clip-padding text-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-[#1a1a1a] focus-visible:outline-offset-[-3px]";

export const win11: ThemeDefinition = {
  system: { name: "Windows 11", family: "windows", year: 2021 },
  metrics: {
    ...usualMetrics,
    "--taskbar-entry-height": "36px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "36px",
    "--start-button-padding": "0 8px",
    "--start-menu-width": "280px",
    "--start-menu-padding": "10px",
    "--start-menu-item-padding": "6px 10px",
    "--window-content-padding": "12px",
    "--title-bar-height": "32px",
    "--title-bar-padding": "0 0 0 12px",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 10px",
    "--title-button-width": "46px",
    "--title-button-height": "32px",
    "--button-height": "30px",
    "--button-min-width": "90px",
    "--field-height": "30px",
    "--version-tab-height": "26px",
    "--version-tab-padding": "0 12px",
    "--version-tab-gap": "2px",
    "--version-list-margin": "0 6px",
  },
  desktop: {
    background: "bg-[#a9c8ea] bg-[url('/wallpapers/Win11.svg')] bg-cover bg-center",
    text: "text-[12px] text-[#1a1a1a] [font-family:'Segoe_UI_Variable_Text','Segoe_UI','Noto_Sans',sans-serif]",
    iconImageSelected: "[filter:brightness(1.08)]",
    iconLabel: "rounded-[4px] bg-[#0b2750a6] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[4px] bg-[#2f5f94] text-white shadow-[inset_0_0_0_1px_#c5dcf5]",
  },
  window: {
    frame:
      "overflow-hidden rounded-[8px] bg-[#f3f3f3] shadow-[0_0_0_1px_#0000003d,0_12px_32px_2px_#00000066]",
    frameInactive:
      "overflow-hidden rounded-[8px] bg-[#f3f3f3] shadow-[0_0_0_1px_#00000026,0_4px_12px_#00000040]",
    titleBar: "bg-[linear-gradient(90deg,#e8effa,#f1f1f6)]",
    titleBarInactive: "bg-[#f3f3f3]",
    titleIcon: "",
    title: "text-[#1a1a1a]",
    titleInactive: "text-[#6b6b6b]",
    content: "bg-[#f9f9f9] text-[#1a1a1a]",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `rounded-[4px] border border-[#005fb8] border-b-[#003e73] bg-[#005fb8] text-white enabled:hover:bg-[#196ebf] enabled:active:bg-[#327ec5] ${focus}`,
    windowButton: `${titleButton} hover:bg-[#00000012] active:bg-[#0000000a]`,
    maximizeButton: "text-[#1a1a1a] [&>svg]:opacity-35",
    closeButton: `${titleButton} hover:bg-[#c42b1c] hover:text-white active:bg-[#c83c31]`,
    windowButtonInactive: "opacity-55 hover:opacity-100 focus-visible:opacity-100",
    textField:
      "rounded-[4px] border border-[#e5e5e5] border-b-[#868686] bg-white text-[#1a1a1a] outline-none hover:bg-[#fbfbfb] focus:border-b-[#005fb8] focus:shadow-[inset_0_-1px_#005fb8]",
    status: "rounded-[4px] border border-[#d5e5d5] bg-[#dff6dd] text-[#1a1a1a]",
    statusError: "rounded-[4px] border border-[#ecd0ce] bg-[#fde7e9] text-[#8e1a12]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    ...thinWindowGlyphs,
    maximize: {
      width: 10,
      height: 10,
      path: "M2 0h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zM2 1a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z",
    },
  },
  themeSwitcher: {
    kind: `${card} hover:bg-[#f0f0f0] active:bg-[#dfdfdf] ${focus}`,
    kindOpen: `rounded-[4px] border border-[#005fb8] bg-[#dcebf9] text-[#1a1a1a] shadow-[inset_0_0_0_1px_#005fb8] ${focus}`,
  },
  project: {
    title: "text-[20px] font-semibold text-[#1a1a1a]",
    label: "text-[13px] font-semibold text-[#1a1a1a]",
    image: "rounded-[6px] border border-[#e5e5e5] bg-[#f0f0f0]",
    pictureBar: card,
    tag: "rounded-full border border-[#c5d9ee] bg-[#e6f0fa] text-[#003e73]",
    link: button,
    description: `${card} text-[13px]`,
    duration: card,
  },
  versions: {
    row: "rounded-t-[7px] bg-[#e8e8e8]",
    tab: `${tab} hover:bg-[#f0f0f0]`,
    tabChosen: `${tab} border-b-[#fdfdfd] bg-[#fdfdfd] shadow-[inset_0_1px_#d6d6d6,inset_1px_0_#d6d6d6,inset_-1px_0_#d6d6d6]`,
    page: "rounded-b-[7px] border border-[#d6d6d6] bg-[#fdfdfd] text-[#1a1a1a]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-[#c9d3e0] bg-[#e9eff8] text-[#1a1a1a]",
    startButton: `rounded-[5px] hover:bg-[#fafcff] ${focus} focus-visible:outline-offset-[-2px]`,
    startButtonOpen: "rounded-[5px] bg-[#fdfeff] shadow-[0_0_0_1px_#00000014]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton:
      "rounded-[5px] bg-[linear-gradient(#8a8a8a,#8a8a8a)] bg-size-[8px_3px] bg-[position:50%_100%] bg-no-repeat hover:bg-[#fafcff]",
    windowButtonActive:
      "rounded-[5px] bg-[#fdfeff] text-[#1a1a1a] shadow-[inset_0_-3px_#005fb8,0_0_0_1px_#00000014]",
    windowCloseButton: "rounded-[5px] hover:bg-[#c42b1c] hover:text-white",
    tray: "text-[#1a1a1a]",
  },
  startMenu: {
    panel:
      "mb-[4px] rounded-[8px] border border-[#c4ccd8] bg-[#f1f4fa] text-[#1a1a1a] shadow-[0_8px_24px_#00000050]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "rounded-[4px] text-[#1a1a1a] hover:bg-white hover:shadow-[0_0_0_1px_#0000000f] focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-[#1a1a1a]",
    separator: "mx-[6px] my-[6px] h-px bg-[#d3d9e3]",
  },
  icons: { files: iconFiles("Win11"), className: "" },
  sounds: { error: "/sounds/win11.mp3" },
};
