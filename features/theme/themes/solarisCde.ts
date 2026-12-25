import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Solaris 9". The Common Desktop Environment.

const raised =
  "bg-[#aeb2c3] text-black shadow-[inset_1px_1px_#dcdee5,inset_2px_2px_#dcdee5,inset_-1px_-1px_#5d6069,inset_-2px_-2px_#5d6069]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-[#b24d7a] focus-visible:outline-offset-1";
const button = `${raised} enabled:hover:bg-[#b9bdcc] enabled:active:bg-[#9397a5] enabled:active:shadow-[inset_2px_2px_#5d6069,inset_-2px_-2px_#dcdee5] disabled:text-[#404040] ${focus}`;
const titleButton =
  "bg-inherit shadow-[inset_1px_1px_#ffffff70,inset_-1px_-1px_#00000070] hover:brightness-110 active:brightness-85 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-3px]";
const sunken =
  "shadow-[inset_1px_1px_#5d6069,inset_2px_2px_#5d6069,inset_-1px_-1px_#dcdee5,inset_-2px_-2px_#dcdee5]";
const shallow = "shadow-[inset_1px_1px_#5d6069,inset_-1px_-1px_#dcdee5]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "text-black shadow-[inset_1px_1px_#dcdee5,inset_2px_2px_#dcdee5,inset_-1px_0_#5d6069,inset_-2px_0_#5d6069] focus-visible:outline-2 focus-visible:outline-[#b24d7a] focus-visible:outline-offset-[-5px]";

export const solarisCde: ThemeDefinition = {
  system: { name: "Solaris 9", family: "other", year: 2002 },
  metrics: {
    ...usualMetrics,
    "--start-button-height": "34px",
    "--window-padding": "5px",
    "--title-bar-height": "21px",
    "--title-bar-margin": "0 0 2px",
    "--title-bar-padding": "0",
    "--title-bar-gap": "0",
    "--title-button-width": "21px",
    "--title-button-height": "21px",
    "--button-height": "28px",
    "--button-min-width": "85px",
    "--field-height": "28px",
  },
  desktop: {
    background: "bg-[#574c8f] bg-[url('/wallpapers/solarisCde.svg')] bg-size-[180px_120px]",
    text: "text-[13px] text-black [font-family:'Lucida_Sans','Lucida_Grande','Lucida_Sans_Unicode','DejaVu_Sans',sans-serif]",
    iconImageSelected: "[filter:brightness(0.8)]",
    iconLabel: "bg-[#aeb2c3] text-black",
    iconLabelSelected: "bg-[#37305a] text-white",
  },
  window: {
    frame:
      "bg-[#b24d7a] shadow-[inset_1px_1px_#dfa6bf,inset_2px_2px_#dfa6bf,inset_-1px_-1px_#58263c,inset_-2px_-2px_#58263c]",
    frameInactive: raised,
    titleBar: "bg-[#b24d7a] text-white shadow-[inset_1px_1px_#dfa6bf,inset_-1px_-1px_#58263c]",
    titleBarInactive:
      "bg-[#aeb2c3] text-black shadow-[inset_1px_1px_#dcdee5,inset_-1px_-1px_#5d6069]",
    titleIcon: "hidden",
    title: "text-white",
    titleInactive: "text-black",
    content: "bg-[#aeb2c3] text-black",
    ghost: { kind: "outline", className: "border-4 border-[#dcdee5] opacity-70" },
  },
  controls: {
    button,
    defaultButton: `${button} outline-2 outline-[#5d6069] outline-offset-2 focus-visible:outline-offset-3`,
    windowButton: titleButton,
    maximizeButton:
      "bg-inherit shadow-[inset_1px_1px_#ffffff70,inset_-1px_-1px_#00000070] [&>svg]:opacity-50",
    // The space after it makes the left as wide as the two buttons on the right.
    closeButton: `${titleButton} order-first mr-[21px]`,
    windowButtonInactive: "",
    textField: `bg-[#fffaf0] text-black ${sunken} focus:outline-2 focus:outline-[#b24d7a]`,
    status: `bg-[#aeb2c3] text-black ${shallow}`,
    statusError: `bg-[#fffaf0] font-bold text-[#9b1c1c] ${sunken}`,
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#9397a5] [&::-webkit-scrollbar-track]:shadow-[inset_1px_1px_#5d6069,inset_-1px_-1px_#dcdee5] [&::-webkit-scrollbar-thumb]:bg-[#aeb2c3] [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#dcdee5,inset_2px_2px_#dcdee5,inset_-1px_-1px_#5d6069,inset_-2px_-2px_#5d6069] [&::-webkit-scrollbar-button:single-button]:bg-[#9397a5] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/solarisCde/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/solarisCde/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#aeb2c3_#9397a5]`,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 5, height: 5, path: "M0 0h5v5H0zM1 1v3h3V1z", sharp: true },
    maximize: { width: 11, height: 11, path: "M0 0h11v11H0zM1 1v9h9V1z", sharp: true },
    close: { width: 11, height: 5, path: "M0 0h11v5H0zM1 1v3h9V1z", sharp: true },
  },
  themeSwitcher: {
    kind: `${raised} hover:bg-[#b9bdcc] active:bg-[#9397a5] active:shadow-[inset_2px_2px_#5d6069,inset_-2px_-2px_#dcdee5] ${focus}`,
    kindOpen: `bg-[#b24d7a] text-white ${sunken} ${focus}`,
  },
  project: {
    title: "text-[20px] font-bold",
    label: "font-bold",
    image: `bg-[#9397a5] ${sunken}`,
    pictureBar: `bg-[#aeb2c3] text-black ${shallow}`,
    tag: `bg-[#aeb2c3] text-black ${shallow}`,
    link: button,
    description: `bg-[#fffaf0] text-black ${sunken}`,
    duration: `bg-[#aeb2c3] text-black ${shallow}`,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#9397a5] hover:bg-[#a0a4b3]`,
    tabChosen: `${tab} bg-[#aeb2c3]`,
    page: "bg-[#aeb2c3] text-black shadow-[inset_1px_1px_#dcdee5,inset_-1px_-1px_#5d6069]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    // The Front Panel.
    edge: "bottom",
    bar: raised,
    startButton: `hover:bg-[#b9bdcc] ${focus}`,
    startButtonOpen: `bg-[#9397a5] ${sunken}`,
    startLabel: "",
    separator: "h-[30px] w-[4px] flex-none border-l border-[#5d6069] shadow-[inset_1px_0_#dcdee5]",
    windowButton:
      "bg-[#63639c] text-white shadow-[inset_1px_1px_#37305a,inset_-1px_-1px_#b7b7d2] hover:bg-[#574c8f]",
    windowButtonActive:
      "bg-[#37305a] text-white shadow-[inset_1px_1px_#1d1933,inset_-1px_-1px_#b7b7d2]",
    windowCloseButton: "hover:text-[#ffc2d8]",
    tray: "text-black",
  },
  startMenu: {
    panel: raised,
    bannerSide: "top",
    banner:
      "bg-[#b24d7a] py-[4px] text-center text-white shadow-[inset_1px_1px_#dfa6bf,inset_-1px_-1px_#58263c]",
    list: "",
    item: "text-black outline-1 outline-transparent outline-offset-[-2px] hover:outline-[#b24d7a] hover:bg-[#b9bdcc] focus-visible:bg-[#b9bdcc] focus-visible:outline-2 focus-visible:outline-[#b24d7a]",
    separator: "my-[3px] h-[2px] border-t border-[#5d6069] border-b border-b-[#dcdee5]",
  },
  icons: { files: iconFiles("solarisCde"), className: "" },
  sounds: { error: "/sounds/solarisCde.mp3" },
};
