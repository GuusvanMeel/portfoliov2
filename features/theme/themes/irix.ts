import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "IRIX 5.3".

const raised =
  "shadow-[inset_1px_1px_#f2f2f2,inset_2px_2px_#dddddd,inset_-1px_-1px_#424242,inset_-2px_-2px_#808080]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-[#00003f] focus-visible:outline-offset-1";
const button = `bg-[#c1c1c1] text-black ${raised} enabled:hover:bg-[#d4d4d4] enabled:active:bg-[#a9a9a9] disabled:text-[#4a4a4a] ${focus}`;
const titleButton =
  "bg-inherit text-black shadow-[inset_1px_1px_#dddddd,inset_-1px_-1px_#424242] hover:brightness-115 active:brightness-85 focus-visible:outline-2 focus-visible:outline-[#00003f] focus-visible:outline-offset-[-3px]";
const sunken = "shadow-[inset_1px_1px_#424242,inset_2px_2px_#808080,inset_-1px_-1px_#f2f2f2]";
const shallow = "shadow-[inset_1px_1px_#808080,inset_-1px_-1px_#f2f2f2]";
const slanted = "font-bold italic";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[4px] text-black shadow-[inset_1px_1px_#f2f2f2,inset_2px_2px_#dddddd,inset_-1px_0_#424242,inset_-2px_0_#808080] focus-visible:outline-2 focus-visible:outline-[#00003f] focus-visible:outline-offset-[-5px]";

export const irix: ThemeDefinition = {
  system: { name: "IRIX 5.3", family: "other", year: 1994 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0 4px",
    "--start-button-height": "34px",
    "--window-padding": "6px",
    "--title-bar-height": "22px",
    "--title-bar-margin": "0 0 3px",
    "--title-bar-padding": "0",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 0",
    "--title-button-width": "24px",
    "--title-button-height": "22px",
    "--button-height": "28px",
    "--button-min-width": "85px",
    "--field-height": "26px",
  },
  desktop: {
    background: "bg-[#4c719e]",
    text: "text-[13px] text-black [font-family:Helvetica,Arial,sans-serif]",
    iconImageSelected: "[filter:sepia(1)_saturate(3)_brightness(1.1)]",
    iconLabel: `bg-[#2f4d73] text-white`,
    iconLabelSelected: "bg-[#ffff66] text-black",
  },
  window: {
    frame: `bg-[#b4b4b4] ${raised}`,
    frameInactive: `bg-[#808080] ${raised}`,
    titleBar: "bg-[#b4b4b4]",
    titleBarInactive: "bg-[#808080]",
    titleIcon: "hidden",
    title: `px-[8px] ${slanted} text-black`,
    titleInactive: `px-[8px] ${slanted} text-black`,
    content: `bg-[#c1c1c1] text-black ${shallow}`,
    ghost: { kind: "outline", className: "border-2 border-[#ff0000]" },
  },
  controls: {
    button,
    defaultButton: `${button} outline-2 outline-[#808080] outline-offset-2 focus-visible:outline-offset-3`,
    windowButton: titleButton,
    maximizeButton:
      "bg-inherit text-black shadow-[inset_1px_1px_#dddddd,inset_-1px_-1px_#424242] [&>svg]:opacity-45",
    closeButton: `${titleButton} order-first`,
    windowButtonInactive: "",
    textField: `bg-[#d9c8c8] text-black outline-none ${sunken} focus:bg-[#f3e6e6]`,
    status: `bg-[#c1c1c1] text-black ${shallow}`,
    statusError: `bg-[#f3e6e6] font-bold text-[#8b0000] ${sunken}`,
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#999999] [&::-webkit-scrollbar-track]:shadow-[inset_1px_1px_#424242] [&::-webkit-scrollbar-thumb]:bg-[#c1c1c1] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/irix/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#f2f2f2,inset_2px_2px_#dddddd,inset_-1px_-1px_#424242,inset_-2px_-2px_#808080] [&::-webkit-scrollbar-button:single-button]:bg-[#c1c1c1] [&::-webkit-scrollbar-button:single-button]:shadow-[inset_1px_1px_#f2f2f2,inset_-1px_-1px_#424242] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/irix/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/irix/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#c1c1c1_#999999]`,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 4, height: 4, path: "M0 0h4v4H0z", sharp: true },
    maximize: { width: 10, height: 10, path: "M0 0h10v10H0zM1 2v7h8V2z", sharp: true },
    close: { width: 12, height: 4, path: "M0 0h12v4H0zM1 1v2h10V1z", sharp: true },
  },
  themeSwitcher: {
    kind: `bg-[#c1c1c1] text-black ${raised} hover:bg-[#d4d4d4] active:bg-[#a9a9a9] active:shadow-[inset_1px_1px_#424242,inset_2px_2px_#808080,inset_-1px_-1px_#f2f2f2] ${focus}`,
    kindOpen: `bg-[#ffff99] text-black ${sunken} ${focus}`,
  },
  project: {
    title: `text-[20px] ${slanted}`,
    label: slanted,
    image: `bg-[#808080] ${sunken}`,
    pictureBar: `bg-[#c1c1c1] text-black ${shallow}`,
    tag: `bg-[#c1c1c1] text-black ${shallow}`,
    link: `${button} ${slanted}`,
    description: `bg-[#dddddd] text-black ${sunken}`,
    duration: `bg-[#c1c1c1] text-black ${shallow}`,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#a9a9a9] hover:bg-[#b6b6b6]`,
    tabChosen: `${tab} bg-[#c1c1c1]`,
    page: "bg-[#c1c1c1] text-black shadow-[inset_1px_1px_#f2f2f2,inset_-1px_-1px_#424242]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // The Toolchest is at the top left.
    edge: "top",
    bar: `bg-[#808080] text-black ${raised}`,
    startButton: `bg-[#c1c1c1] ${raised} ${slanted} hover:bg-[#d4d4d4] ${focus}`,
    startButtonOpen: `bg-[#dddddd] ${sunken} ${slanted}`,
    startLabel: "",
    separator: "hidden",
    windowButton: `bg-[#aaaaaa] ${raised} ${slanted} hover:bg-[#c1c1c1]`,
    windowButtonActive: `bg-[#dddddd] ${sunken} ${slanted}`,
    windowCloseButton: "hover:text-[#8b0000]",
    tray: `${slanted} text-black`,
  },
  startMenu: {
    panel: `bg-[#c1c1c1] ${raised}`,
    bannerSide: "none",
    banner: "",
    list: "",
    item: `${slanted} text-black hover:bg-[#dddddd] hover:shadow-[inset_1px_1px_#f2f2f2,inset_-1px_-1px_#424242] focus-visible:bg-[#dddddd] focus-visible:shadow-[inset_1px_1px_#f2f2f2,inset_-1px_-1px_#424242] focus-visible:outline-none`,
    separator: "mx-[4px] my-[3px] h-[2px] border-t border-[#808080] border-b border-b-[#f2f2f2]",
  },
  icons: { files: iconFiles("irix"), className: "" },
  sounds: { error: "/sounds/irix.mp3" },
};
