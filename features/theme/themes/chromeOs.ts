import {
  iconFiles,
  smoothGlyphs,
  thinScrollbar,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "ChromeOS 117".

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#0b57d0] focus-visible:outline-offset-1";
const button = `rounded-full border border-[#747775] bg-white font-medium text-[#0b57d0] enabled:hover:bg-[#edf2fb] enabled:active:bg-[#dbe6f9] disabled:text-[#606060] ${focus}`;
const titleButton = `rounded-full text-[#1f1f1f] hover:bg-[#0000001a] active:bg-[#0000002b] ${focus}`;
const card = "rounded-[12px] bg-[#f0f4f9] text-[#1f1f1f]";

const tab =
  "rounded-t-[10px] text-[#1f1f1f] focus-visible:outline-2 focus-visible:outline-[#0b57d0] focus-visible:outline-offset-[-4px]";

export const chromeOs: ThemeDefinition = {
  system: { name: "ChromeOS 117", family: "other", year: 2023 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0 8px",
    "--taskbar-gap": "6px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "36px",
    "--start-button-padding": "0 6px",
    "--start-menu-width": "280px",
    "--start-menu-padding": "10px",
    "--start-menu-item-padding": "7px 12px",
    "--window-content-padding": "12px",
    "--title-bar-height": "32px",
    "--title-bar-padding": "0 6px 0 12px",
    "--title-bar-gap": "4px",
    "--title-margin": "0 auto 0 4px",
    "--title-button-width": "26px",
    "--title-button-height": "26px",
    "--desktop-icon-size": "52px",
    "--button-height": "32px",
    "--button-min-width": "90px",
    "--field-height": "34px",
    "--version-tab-height": "27px",
    "--version-tab-padding": "0 14px",
    "--version-tab-gap": "2px",
    "--version-list-margin": "0 8px",
  },
  desktop: {
    background: "bg-[#7ba6c9] bg-[url('/wallpapers/chromeOs.svg')] bg-cover bg-center",
    text: "text-[13px] text-[#1f1f1f] [font-family:'Google_Sans',Roboto,'Noto_Sans','Segoe_UI',sans-serif]",
    iconImageSelected: "[filter:brightness(1.08)]",
    iconLabel: "rounded-[6px] bg-[#12233aa6] text-white",
    iconLabelSelected: "rounded-[6px] bg-[#0b57d0] text-white",
  },
  window: {
    frame:
      "overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_1px_#0000001f,0_10px_28px_2px_#00000066]",
    frameInactive:
      "overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_1px_#0000001a,0_3px_10px_#00000040]",
    titleBar: "bg-[#d3e3fd]",
    titleBarInactive: "bg-[#e9eef6]",
    titleIcon: "",
    title: "font-medium text-[#1f1f1f]",
    titleInactive: "font-medium text-[#5b5f64]",
    content: "bg-white text-[#1f1f1f]",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `rounded-full bg-[#0b57d0] font-medium text-white enabled:hover:bg-[#1f64d6] enabled:active:bg-[#0a4db8] ${focus}`,
    windowButton: titleButton,
    maximizeButton: "text-[#1f1f1f] [&>svg]:opacity-35",
    closeButton: titleButton,
    windowButtonInactive: "opacity-60 hover:opacity-100 focus-visible:opacity-100",
    textField:
      "rounded-[8px] border border-[#747775] bg-white text-[#1f1f1f] outline-none focus:border-[#0b57d0] focus:shadow-[inset_0_0_0_1px_#0b57d0]",
    status: "rounded-[8px] bg-[#c4eed0] text-[#072711]",
    statusError: "rounded-[8px] bg-[#f9dedc] text-[#8c1d18]",
    scrollbar: thinScrollbar,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 10, height: 10, path: "M0 7h10v1.500H0z" },
    maximize: {
      width: 10,
      height: 10,
      path: "M1 0h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1zM1.500 1.500v7h7v-7z",
    },
    close: {
      width: 10,
      height: 10,
      path: "M1.100 0L5 3.900 8.900 0 10 1.100 6.100 5 10 8.900 8.900 10 5 6.100 1.100 10 0 8.900 3.900 5 0 1.100z",
    },
  },
  themeSwitcher: {
    kind: `${card} hover:bg-[#e3eaf4] active:bg-[#cfdbec] ${focus}`,
    kindOpen: `rounded-[12px] bg-[#c2dbff] text-[#062e6f] shadow-[inset_0_0_0_2px_#0b57d0] ${focus}`,
  },
  project: {
    title: "text-[21px] text-[#1f1f1f]",
    label: "font-medium text-[#444746]",
    image: "rounded-[12px] bg-[#e9eef6]",
    pictureBar: "rounded-full bg-[#e9eef6] text-[#1f1f1f]",
    tag: "rounded-[8px] bg-[#c2dbff] text-[#062e6f]",
    link: button,
    description: card,
    duration: "rounded-[8px] bg-[#e9eef6] text-[#1f1f1f]",
  },
  versions: {
    row: "rounded-t-[10px] bg-[#d3e3fd]",
    tab: `${tab} border-b border-transparent bg-clip-padding hover:bg-[#e6effe]`,
    tabChosen: `${tab} bg-white`,
    page: "rounded-b-[10px] border border-[#d3e3fd] border-t-white bg-white text-[#1f1f1f]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // The shelf, with the launcher at its start.
    edge: "bottom",
    bar: "bg-[#e6ecf5] text-[#1f1f1f]",
    startButton: `rounded-full bg-[#ffffff] hover:bg-[#f3f6fc] ${focus} focus-visible:outline-offset-[-2px]`,
    startButtonOpen: "rounded-full bg-[#c2dbff]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton: "rounded-full hover:bg-[#d5deeb]",
    windowButtonActive: "rounded-full bg-[#ffffff] text-[#1f1f1f] shadow-[inset_0_0_0_1px_#a8b7cc]",
    windowCloseButton: "rounded-full hover:text-[#b3261e]",
    tray: "my-[4px] rounded-full bg-[#ffffff] text-[#1f1f1f]",
  },
  startMenu: {
    panel: "mb-[3px] rounded-[20px] bg-[#f3f6fc] text-[#1f1f1f] shadow-[0_6px_20px_#00000060]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "rounded-full text-[#1f1f1f] hover:bg-[#d3e3fd] focus-visible:bg-[#d3e3fd] focus-visible:outline-2 focus-visible:outline-[#0b57d0]",
    separator: "mx-[12px] my-[6px] h-px bg-[#c4c7c5]",
  },
  icons: { files: iconFiles("chromeOs"), className: "" },
  sounds: { error: "/sounds/chromeOs.mp3" },
};
