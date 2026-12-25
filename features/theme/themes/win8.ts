import {
  arrowScrollbar,
  iconFiles,
  smoothGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 8".

const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const buttonShape =
  "border bg-[linear-gradient(180deg,#f0f0f0,#e5e5e5)] text-black enabled:hover:border-[#7eb4ea] enabled:hover:bg-[linear-gradient(180deg,#ecf4fc,#dcecfc)] enabled:active:border-[#569de5] enabled:active:bg-[linear-gradient(180deg,#daecfc,#c4e0fc)] disabled:text-[#606060]";
const button = `${buttonShape} ${focus} border-[#acacac]`;
const titleButton =
  "self-start focus-visible:outline-1 focus-visible:outline-black focus-visible:outline-offset-[-3px]";
const field = "border border-[#ababab] bg-white text-black";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "text-black focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";

export const win8: ThemeDefinition = {
  system: { name: "Windows 8", family: "windows", year: 2012 },
  metrics: {
    ...usualMetrics,
    "--taskbar-padding": "0",
    "--taskbar-gap": "2px",
    "--taskbar-entry-height": "40px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "40px",
    "--start-button-padding": "0 12px",
    "--start-menu-width": "270px",
    "--start-menu-padding": "14px",
    "--start-menu-item-padding": "8px 12px",
    "--window-padding": "0 7px 7px",
    "--window-content-padding": "11px",
    "--title-bar-height": "30px",
    "--title-bar-padding": "0 0 0 2px",
    "--title-bar-gap": "0",
    "--title-button-width": "27px",
    "--title-button-height": "20px",
    "--button-height": "23px",
    "--field-height": "23px",
  },
  desktop: {
    background: "bg-[#2a8fc4] bg-[url('/wallpapers/Win8.svg')] bg-cover bg-center",
    text: "text-[12px] text-black [font-family:'Segoe_UI',Tahoma,'Noto_Sans',sans-serif]",
    iconImageSelected: "[filter:brightness(1.1)]",
    iconLabel: "bg-[#0b2f45b3] text-white",
    iconLabelSelected: "bg-[#1f6a99] text-white shadow-[inset_0_0_0_1px_#a6d8f5]",
  },
  window: {
    frame: "border border-[#4a8fb8] bg-[#6fb7de]",
    frameInactive: "border border-[#bfbfbf] bg-[#ebebeb]",
    titleBar: "",
    titleBarInactive: "",
    // The space after the icon makes the left as wide as the three buttons on the right.
    titleIcon: "mr-[80px]",
    title: "text-[14px] text-black",
    titleInactive: "text-[14px] text-[#5c5c5c]",
    content: "border border-[#4a8fb8] bg-white text-black",
    ghost: { kind: "translucent", className: "opacity-95" },
  },
  controls: {
    button,
    defaultButton: `${buttonShape} ${focus} border-[#3399ff]`,
    windowButton: `${titleButton} text-black hover:bg-[#3665b3] hover:text-white active:bg-[#3d6099]`,
    maximizeButton: "self-start text-black [&>svg]:opacity-40",
    closeButton: `${titleButton} [--title-button-width:45px] mr-[-1px] bg-[#c75050] text-white hover:bg-[#e04343] active:bg-[#993d3d]`,
    windowButtonInactive: "saturate-0 hover:saturate-100 focus-visible:saturate-100",
    textField: `${field} hover:border-[#7eb4ea] focus:border-[#3399ff] focus:outline-1 focus:outline-[#3399ff]`,
    status: "border border-[#767676] bg-white text-[#404040]",
    statusError: "border border-[#c75050] bg-white text-[#a80000]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:bg-[#f0f0f0] [&::-webkit-scrollbar-thumb]:border-x [&::-webkit-scrollbar-thumb]:border-[#f0f0f0] [&::-webkit-scrollbar-thumb]:bg-[#cdcdcd] [&::-webkit-scrollbar-thumb]:hover:bg-[#a6a6a6] [&::-webkit-scrollbar-button:single-button]:bg-[#f0f0f0] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win10/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win10/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#cdcdcd_#f0f0f0]`,
  },
  glyphs: {
    ...smoothGlyphs,
    minimize: { width: 9, height: 8, path: "M0 5h9v2H0z", sharp: true },
    maximize: { width: 9, height: 8, path: "M0 0h9v8H0zM1 2v5h7V2z", sharp: true },
    close: {
      width: 9,
      height: 8,
      path: "M0 0h2l2.500 2.900L7 0h2L5.500 4 9 8H7L4.500 5.100 2 8H0l3.500-4z",
    },
  },
  themeSwitcher: {
    kind: `border border-[#d9d9d9] bg-white text-black hover:border-[#70c0e7] hover:bg-[#e5f3fb] active:bg-[#cbe8f6] ${focus}`,
    kindOpen: `border border-[#1c7fae] bg-[#cbe8f6] text-black shadow-[inset_0_0_0_1px_#1c7fae] ${focus}`,
  },
  project: {
    title: "text-[21px] text-black [font-family:'Segoe_UI_Light','Segoe_UI',sans-serif]",
    label: "text-[13px] text-[#1e5f8a]",
    image: "border border-[#d9d9d9] bg-[#f5f5f5]",
    pictureBar: "border border-[#dadbdc] bg-[#f5f6f7] text-black",
    tag: "bg-[#1f6a99] text-white",
    link: button,
    description: `${field} text-[13px]`,
    duration: "border border-[#dadbdc] bg-[#f5f6f7] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[linear-gradient(180deg,#f0f0f0,#e5e5e5)] shadow-[inset_0_1px_#acacac,inset_1px_0_#acacac,inset_-1px_0_#acacac] hover:bg-[linear-gradient(180deg,#ecf4fc,#dcecfc)] hover:shadow-[inset_0_1px_#7eb4ea,inset_1px_0_#7eb4ea,inset_-1px_0_#7eb4ea]`,
    tabChosen: `${tab} bg-white shadow-[inset_0_1px_#acacac,inset_1px_0_#acacac,inset_-1px_0_#acacac]`,
    page: "border border-[#acacac] bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "bg-[#24607f] text-white",
    startButton:
      "hover:bg-[#3d7c9e] focus-visible:outline-1 focus-visible:outline-white focus-visible:outline-offset-[-3px]",
    startButtonOpen: "bg-[#174560]",
    startLabel: "sr-only",
    separator: "hidden",
    windowButton: "bg-[#326f90] text-white hover:bg-[#3a7797]",
    windowButtonActive: "bg-[#b9dcef] text-black shadow-[inset_0_0_0_1px_#dff1fb]",
    windowCloseButton: "hover:bg-[#c75050] hover:text-white",
    tray: "text-white",
  },
  startMenu: {
    // The tiles of the Start screen.
    panel: "bg-[#180052]",
    bannerSide: "top",
    banner:
      "pb-[12px] text-[26px] leading-none text-white [font-family:'Segoe_UI_Light','Segoe_UI',sans-serif]",
    list: "flex flex-col gap-[8px]",
    item: "bg-[#4a2aa0] text-[13px] text-white outline-2 outline-transparent hover:bg-[#5a35bd] hover:outline-[#8f7bd0] focus-visible:bg-[#5a35bd] focus-visible:outline-white",
    separator: "hidden",
  },
  icons: { files: iconFiles("Win8"), className: "" },
  sounds: { error: "/sounds/win10.mp3" },
};
