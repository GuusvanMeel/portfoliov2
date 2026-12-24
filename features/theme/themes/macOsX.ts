import { smoothCheck } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Mac OS X".

const focus =
  "focus-visible:outline-3 focus-visible:outline-[#5a9ae0] focus-visible:outline-offset-1";
const gel =
  "rounded-full border shadow-[inset_0_1px_2px_#ffffff,0_1px_2px_#00000040] text-black enabled:active:brightness-85 disabled:text-[#606060]";
const button = `${gel} ${focus} border-[#8a8a8a] bg-[linear-gradient(180deg,#ffffff,#f0f0f0_45%,#dcdcdc_50%,#ffffff)]`;
const light = "rounded-full border text-[#3d0000] [&>svg]:opacity-0 [&>svg]:hover:opacity-100";
const kind = `rounded-[8px] border text-black ${focus}`;
const pinstripes = "bg-[repeating-linear-gradient(180deg,#ffffff_0_2px,#f1f1f1_2px_4px)]";
const field = "border border-[#a8a8a8] border-t-[#7d7d7d] bg-white text-black";

// A tab that is not chosen ends 2 px lower and leaves the line of the page free.
const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "rounded-t-[7px] text-black focus-visible:outline-3 focus-visible:outline-[#5a9ae0] focus-visible:outline-offset-[-3px]";

export const macOsX: ThemeDefinition = {
  system: { name: "Mac OS X", family: "macintosh", year: 2002 },
  metrics: {
    "--taskbar-height": "36px",
    "--taskbar-padding": "0 8px",
    "--taskbar-gap": "4px",
    "--taskbar-entry-height": "35px",
    "--taskbar-entry-width": "210px",
    "--taskbar-icon-size": "22px",
    "--start-button-height": "35px",
    "--start-button-padding": "0 14px 0 10px",
    "--start-icon-size": "24px",
    "--start-menu-width": "230px",
    "--start-menu-padding": "4px 0",
    "--start-menu-item-padding": "5px 14px",
    "--start-menu-icon-size": "24px",
    "--window-padding": "0",
    "--window-content-margin": "0",
    "--window-content-padding": "14px",
    "--title-bar-height": "23px",
    "--title-bar-margin": "0",
    // The space on the right equals the three buttons on the left, so the title is in the middle.
    "--title-bar-padding": "0 68px 0 8px",
    "--title-bar-gap": "6px",
    "--title-margin": "0 auto",
    "--title-icon-size": "16px",
    "--title-button-width": "14px",
    "--title-button-height": "14px",
    "--desktop-icon-size": "56px",
    "--button-height": "22px",
    "--button-min-width": "72px",
    "--field-height": "23px",
    "--version-tab-height": "25px",
    "--version-tab-padding": "0 14px",
    "--version-tab-gap": "0px",
    "--version-list-margin": "0 auto",
    "--version-page-padding": "8px",
  },
  desktop: {
    background:
      "bg-[#2f64b0] bg-[radial-gradient(ellipse_90%_50%_at_30%_110%,#a9d4fa_0%,transparent_70%),radial-gradient(ellipse_120%_45%_at_80%_-10%,#1c3f86_0%,transparent_75%),linear-gradient(160deg,#2a5aa6,#4f8fd6_55%,#2f64b0)]",
    text: "text-[12px] text-black [font-family:'Lucida_Grande','Lucida_Sans_Unicode','Helvetica_Neue',sans-serif]",
    iconImageSelected: "[filter:brightness(0.65)]",
    iconLabel:
      "rounded-[8px] bg-[#10264f99] text-white [text-shadow:0_1px_3px_#000000,0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[8px] bg-[#2a5db0] text-white",
  },
  window: {
    frame:
      "overflow-hidden rounded-t-[8px] bg-[#f6f6f6] shadow-[0_0_0_1px_#00000040,0_8px_24px_4px_#00000080]",
    frameInactive:
      "overflow-hidden rounded-t-[8px] bg-[#f6f6f6] shadow-[0_0_0_1px_#00000033,0_4px_12px_1px_#00000055]",
    titleBar:
      "border-b border-[#9a9a9a] bg-[linear-gradient(180deg,#ffffffcc,#ffffff00_50%,#0000001a),repeating-linear-gradient(180deg,#f4f4f4_0_2px,#e4e4e4_2px_4px)]",
    titleBarInactive:
      "border-b border-[#c4c4c4] bg-[repeating-linear-gradient(180deg,#ffffff_0_2px,#f4f4f4_2px_4px)]",
    titleIcon: "hidden",
    title: "text-[13px] text-black",
    titleInactive: "text-[13px] text-[#666666]",
    content: `${pinstripes} text-black`,
    ghost: { kind: "translucent", className: "opacity-90" },
  },
  controls: {
    button,
    defaultButton: `${gel} ${focus} border-[#2d5f9e] bg-[linear-gradient(180deg,#d9ebfc,#9fcbf5_45%,#69aef0_50%,#b5e4ff)]`,
    windowButton: `${light} ${focus} order-[-2] border-[#a87414] bg-[radial-gradient(circle_at_50%_95%,#ffeb9c,#f5b32e_55%,#c98612)] shadow-[inset_0_2px_2px_#ffffffb0]`,
    maximizeButton: `${light} order-[-1] border-[#a0a0a0] bg-[radial-gradient(circle_at_50%_95%,#ffffff,#d9d9d9_55%,#b9b9b9)] shadow-[inset_0_2px_2px_#ffffffb0] [&>svg]:hidden`,
    closeButton: `${light} ${focus} order-[-3] border-[#9c2a20] bg-[radial-gradient(circle_at_50%_95%,#ffb3a6,#ee4b3e_55%,#b81f14)] shadow-[inset_0_2px_2px_#ffffffb0]`,
    windowButtonInactive: "grayscale brightness-130 hover:filter-none focus-visible:filter-none",
    textField: `${field} shadow-[inset_0_1px_2px_#00000030] focus:outline-3 focus:outline-[#7fb2ea]`,
    status: "rounded-[4px] border border-[#a8a8a8] bg-white text-black",
    statusError: "rounded-[4px] border border-[#b3261e] bg-white text-[#a11d16]",
    scrollbar:
      "[&::-webkit-scrollbar]:w-[15px] [&::-webkit-scrollbar-track]:bg-[linear-gradient(90deg,#c4c4c4,#f4f4f4_40%,#ffffff)] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#3a6fb5] [&::-webkit-scrollbar-thumb]:bg-[linear-gradient(90deg,#8fc2f5,#d3eafd_25%,#5b9fe6_50%,#a8dcff)] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[16px] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/macOSX/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/macOSX/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#5b9fe6_#eeeeee]",
  },
  glyphs: {
    check: smoothCheck,
    minimize: { width: 8, height: 8, path: "M0 3h8v2H0z" },
    maximize: { width: 8, height: 8, path: "M3 0h2v3h3v2H5v3H3V5H0V3h3z" },
    close: {
      width: 8,
      height: 8,
      path: "M1.500 0L4 2.500 6.500 0 8 1.500 5.500 4 8 6.500 6.500 8 4 5.500 1.500 8 0 6.500 2.500 4 0 1.500z",
    },
    taskbarClose: {
      width: 8,
      height: 8,
      path: "M1.200 0L4 2.800 6.800 0 8 1.200 5.200 4 8 6.800 6.800 8 4 5.200 1.200 8 0 6.800 2.800 4 0 1.200z",
    },
    previous: { width: 7, height: 10, path: "M7 0v10L0 5z" },
    next: { width: 7, height: 10, path: "M0 0l7 5-7 5z" },
    play: { width: 9, height: 10, path: "M0 0l9 5-9 5z" },
    stop: { width: 9, height: 9, path: "M0 0h9v9H0z" },
  },
  themeSwitcher: {
    kind: `${kind} border-[#a8a8a8] bg-[linear-gradient(180deg,#ffffff,#f0f0f0_45%,#e4e4e4_50%,#ffffff)] shadow-[0_1px_2px_#00000040] hover:border-[#5a9ae0] active:bg-[linear-gradient(180deg,#d6d6d6,#c8c8c8_45%,#bcbcbc_50%,#d6d6d6)]`,
    kindOpen: `${kind} border-[#2d5f9e] bg-[linear-gradient(180deg,#d9ebfc,#9fcbf5_45%,#69aef0_50%,#b5e4ff)] shadow-[inset_0_0_0_1px_#2d5f9e,inset_0_2px_4px_1px_#00000040]`,
  },
  project: {
    title: "text-[19px] font-bold",
    label: "font-bold",
    image: "border border-[#a8a8a8] bg-white",
    pictureBar:
      "rounded-[6px] border border-[#b4b4b4] bg-[linear-gradient(180deg,#ffffff,#e6e6e6)] text-black",
    tag: "rounded-full border border-[#8fb4de] bg-[linear-gradient(180deg,#f4faff,#cfe5fb)] text-black",
    link: button,
    description: `${field} text-[13px]`,
    duration: "rounded-full border border-[#b4b4b4] bg-[#f7f7f7] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[linear-gradient(180deg,#ffffff,#f0f0f0_45%,#dcdcdc_50%,#f8f8f8)] shadow-[inset_0_1px_#8a8a8a,inset_1px_0_#8a8a8a,inset_-1px_0_#8a8a8a] hover:brightness-95`,
    tabChosen: `${tab} bg-[linear-gradient(180deg,#d9ebfc,#9fcbf5_45%,#69aef0_50%,#b5e4ff)] shadow-[inset_0_1px_#2d5f9e,inset_1px_0_#2d5f9e,inset_-1px_0_#2d5f9e]`,
    page: "rounded-[4px] border border-[#a8a8a8] bg-[#f9f9f9] text-black",
    arrow: `${gel} ${focus} border-[#8a8a8a] bg-[linear-gradient(180deg,#ffffff,#f0f0f0_45%,#dcdcdc_50%,#ffffff)]`,
  },
  taskbar: {
    edge: "top",
    bar: `${pinstripes} text-[15px] text-black shadow-[0_1px_0_#00000066,0_2px_5px_#00000055]`,
    startButton: "font-bold text-black focus-visible:outline-2 focus-visible:outline-[#5a9ae0]",
    startButtonOpen: "bg-[#2f69c6] font-bold text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:bg-[#dfe9f6]",
    windowButtonActive: "bg-[#2f69c6] text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel: `${pinstripes} rounded-b-[6px] text-black shadow-[0_0_0_1px_#00000033,0_6px_14px_#00000070]`,
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-black hover:bg-[#2f69c6] hover:text-white focus-visible:bg-[#2f69c6] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[5px] h-px bg-[#c4c4c4]",
  },
  icons: {
    files: {
      "start-button": "/icons/macOSX/TaskbarLogo.png",
      "theme-switcher": "/icons/macOSX/ThemeSwitcher.png",
      about: "/icons/macOSX/About.png",
      contact: "/icons/macOSX/Contact.png",
      notepad: "/icons/macOSX/Notepad.png",
      "admin-login": "/icons/macOSX/Login.png",
      project: "/icons/macOSX/Project.png",
    },
    className: "",
  },
  sounds: { error: "/sounds/macOsX.mp3" },
};
