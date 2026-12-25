import { iconFiles } from "@/features/theme/themes/shared";
import { win98 } from "@/features/theme/themes/win98";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 2000". It has the shapes of Windows 98 in warmer greys.

const raisedShape =
  "bg-[#d4d0c8] shadow-[inset_-1px_-1px_#404040,inset_1px_1px_#ffffff,inset_-2px_-2px_#808080]";
const raised = `${raisedShape} text-black`;
const pressedWhileActive =
  "active:shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#404040,inset_2px_2px_#808080]";
const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const pressedIn =
  "bg-[conic-gradient(#ffffff_25%,#d4d0c8_0_50%,#ffffff_0_75%,#d4d0c8_0)] bg-size-[2px_2px] font-bold text-black shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#404040,inset_2px_2px_#808080]";
const windowEdge =
  "bg-[#d4d0c8] text-black shadow-[inset_-1px_-1px_#404040,inset_1px_1px_#d4d0c8,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff]";
const sunken =
  "shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080,inset_-2px_-2px_#d4d0c8,inset_2px_2px_#404040]";
const shallow = "shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080]";
const button = `${raised} ${pressedWhileActive} ${focus}`;

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[3px] bg-[#d4d0c8] text-black shadow-[inset_-1px_0_#404040,inset_1px_1px_#ffffff,inset_-2px_0_#808080] focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";

export const win2000: ThemeDefinition = {
  ...win98,
  system: { name: "Windows 2000", family: "windows", year: 2000 },
  desktop: {
    background: "bg-[#3a6ea5]",
    text: "text-[11px] text-black [font-family:Tahoma,'DejaVu_Sans',Verdana,sans-serif]",
    iconImageSelected: "[filter:sepia(1)_saturate(4)_hue-rotate(185deg)_brightness(0.6)]",
    iconLabel: "bg-[#2f5f93] text-white",
    iconLabelSelected:
      "bg-[#0a246a] text-white outline-1 outline-dotted outline-[#f5db95] outline-offset-[-1px]",
  },
  window: {
    ...win98.window,
    frame: windowEdge,
    frameInactive: windowEdge,
    titleBar: "bg-linear-to-r from-[#0a246a] to-[#3f6fb5]",
    titleBarInactive: "bg-linear-to-r from-[#5c5c5c] to-[#737373]",
    titleInactive: "font-bold text-white",
    content: "bg-[#d4d0c8] text-black",
  },
  controls: {
    ...win98.controls,
    button: `${button} disabled:text-[#606060]`,
    defaultButton: `${button} border border-black disabled:text-[#606060]`,
    windowButton: `${raised} ${pressedWhileActive}`,
    maximizeButton: `${raisedShape} text-[#808080] [&>svg]:drop-shadow-[1px_1px_0_#ffffff]`,
    closeButton: `${raised} ${pressedWhileActive}`,
    textField: `bg-white text-black outline-none ${sunken} focus:shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080,inset_-2px_-2px_#d4d0c8,inset_2px_2px_#404040,0_0_0_1px_#0a246a]`,
    status: "border border-black bg-[#ffffe1] text-black",
    statusError: "border border-black bg-[#ffffe1] text-[#a00000]",
    scrollbar:
      "[&::-webkit-scrollbar]:w-[16px] [&::-webkit-scrollbar-track]:bg-[conic-gradient(#ffffff_25%,#d4d0c8_0_50%,#ffffff_0_75%,#d4d0c8_0)] [&::-webkit-scrollbar-track]:bg-size-[2px_2px] [&::-webkit-scrollbar-thumb]:bg-[#d4d0c8] [&::-webkit-scrollbar-thumb]:shadow-[inset_-1px_-1px_#404040,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[16px] [&::-webkit-scrollbar-button:single-button]:bg-[#d4d0c8] [&::-webkit-scrollbar-button:single-button]:shadow-[inset_-1px_-1px_#404040,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win98/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win98/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#808080_#e8e6e0]",
  },
  themeSwitcher: { kind: `${button} hover:bg-[#dfdcd6]`, kindOpen: `${pressedIn} ${focus}` },
  project: {
    title: "text-[18px] font-bold",
    label: "font-bold",
    image: `bg-[#808080] ${sunken}`,
    pictureBar: `bg-[#d4d0c8] text-black ${shallow}`,
    tag: `bg-[#d4d0c8] text-black ${shallow}`,
    link: button,
    description: `bg-white text-[13px] text-black ${sunken}`,
    duration: `bg-[#d4d0c8] text-black ${shallow}`,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} hover:text-[#0a246a]`,
    tabChosen: tab,
    page: "bg-[#d4d0c8] text-black shadow-[inset_-1px_-1px_#404040,inset_1px_1px_#ffffff,inset_-2px_-2px_#808080]",
    arrow: `${button} disabled:text-[#808080]`,
  },
  taskbar: {
    ...win98.taskbar,
    bar: "bg-[#d4d0c8] text-[13px] text-black shadow-[inset_0_1px_#d4d0c8,inset_0_2px_#ffffff]",
    startButton: `${raised} ${focus} font-bold`,
    startButtonOpen:
      "bg-[#d4d0c8] font-bold text-black shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#404040,inset_2px_2px_#808080]",
    separator:
      "h-[28px] w-[4px] flex-none border-l border-l-[#808080] shadow-[inset_1px_0_#ffffff]",
    windowButton: `${raised} hover:bg-[#dedad3]`,
    windowButtonActive: pressedIn,
    tray: `bg-[#d4d0c8] text-black ${shallow}`,
  },
  startMenu: {
    ...win98.startMenu,
    panel: windowEdge,
    banner:
      "bg-linear-to-t from-[#000000] to-[#0a246a] px-[2px] py-[6px] text-[18px] leading-none font-bold tracking-[-0.5px] text-white [font-family:Arial,sans-serif]",
    item: "text-black hover:bg-[#0a246a] hover:text-white focus-visible:bg-[#0a246a] focus-visible:text-white focus-visible:outline-none",
  },
  icons: { files: iconFiles("Win2000"), className: "" },
  sounds: { error: "/sounds/win95.mp3" },
};
