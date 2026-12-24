import { pixelGlyph } from "@/features/theme/pixelGlyph";
import { pixelCheck } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 98".

const raisedShape =
  "bg-[#c0c0c0] shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#ffffff,inset_-2px_-2px_#808080,inset_2px_2px_#dfdfdf]";
const raised = `${raisedShape} text-black`;
const pressedWhileActive =
  "active:shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#0a0a0a,inset_-2px_-2px_#dfdfdf,inset_2px_2px_#808080]";
const pressedIn =
  "bg-[conic-gradient(#ffffff_25%,#c0c0c0_0_50%,#ffffff_0_75%,#c0c0c0_0)] bg-size-[2px_2px] font-bold text-black shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#0a0a0a,inset_-2px_-2px_#dfdfdf,inset_2px_2px_#808080]";
const windowEdge =
  "bg-[#c0c0c0] text-black shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#dfdfdf,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff]";
const sunken =
  "shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080,inset_-2px_-2px_#dfdfdf,inset_2px_2px_#0a0a0a]";
const shallow = "shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080]";
const dottedFocus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const etchedLine = "h-[2px] border-t border-t-[#808080] border-b border-b-[#ffffff]";

// A tab that is not chosen ends 2 px lower and leaves the line of the page free.
const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab = `rounded-t-[4px] bg-[#c0c0c0] text-black shadow-[inset_-1px_0_#0a0a0a,inset_1px_1px_#ffffff,inset_-2px_0_#808080,inset_2px_2px_#dfdfdf] ${dottedFocus}`;

export const win98: ThemeDefinition = {
  system: { name: "Windows 98", family: "windows", year: 1998 },
  metrics: {
    "--taskbar-height": "40px",
    "--taskbar-padding": "5px 3px 3px",
    "--taskbar-gap": "4px",
    "--taskbar-entry-height": "32px",
    "--taskbar-entry-width": "200px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "32px",
    "--start-button-padding": "0 9px 0 6px",
    "--start-icon-size": "24px",
    "--start-menu-width": "220px",
    "--start-menu-padding": "3px",
    "--start-menu-item-padding": "4px 10px 4px 6px",
    "--start-menu-icon-size": "32px",
    "--window-padding": "3px",
    "--window-content-margin": "1px 0 0",
    "--window-content-padding": "10px",
    "--title-bar-height": "18px",
    "--title-bar-margin": "0",
    "--title-bar-padding": "0 2px",
    "--title-bar-gap": "2px",
    "--title-margin": "0 auto 0 1px",
    "--title-icon-size": "14px",
    "--title-button-width": "16px",
    "--title-button-height": "14px",
    "--desktop-icon-size": "48px",
    "--button-height": "23px",
    "--button-min-width": "75px",
    "--field-height": "21px",
    "--version-tab-height": "23px",
    "--version-tab-padding": "0 9px",
    "--version-tab-gap": "0px",
    "--version-list-margin": "0 2px",
    "--version-page-padding": "8px",
  },
  desktop: {
    background: "bg-[#008080]",
    text: "text-[11px] text-black [font-family:'GuusOS_MS_Sans_Serif',Tahoma,Arial,sans-serif]",
    iconImageSelected: "[filter:sepia(1)_saturate(5)_hue-rotate(190deg)_brightness(0.6)]",
    iconLabel: "bg-[#008080] text-white",
    iconLabelSelected:
      "bg-[#000080] text-white outline-1 outline-dotted outline-[#ffff7f] outline-offset-[-1px]",
  },
  window: {
    frame: windowEdge,
    frameInactive: windowEdge,
    titleBar: "bg-linear-to-r from-[#000080] to-[#0f78c0]",
    titleBarInactive: "bg-linear-to-r from-[#5a5a5a] to-[#747474]",
    titleIcon: "",
    title: "font-bold text-white",
    titleInactive: "font-bold text-[#ffffff] [text-shadow:0_0_1px_#404040]",
    content: "bg-[#c0c0c0] text-black",
    ghost: {
      kind: "outline",
      className:
        "border-2 border-dotted border-black shadow-[0_0_0_1px_#ffffff,inset_0_0_0_1px_#ffffff]",
    },
  },
  controls: {
    button: `${raised} ${pressedWhileActive} ${dottedFocus} disabled:text-[#606060]`,
    defaultButton: `${raised} ${pressedWhileActive} ${dottedFocus} border border-black disabled:text-[#606060]`,
    windowButton: `${raised} ${pressedWhileActive}`,
    maximizeButton: `${raisedShape} text-[#808080] [&>svg]:drop-shadow-[1px_1px_0_#ffffff]`,
    closeButton: `${raised} ${pressedWhileActive}`,
    windowButtonInactive: "",
    textField: `bg-white text-black outline-none ${sunken} focus:shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#808080,inset_-2px_-2px_#dfdfdf,inset_2px_2px_#0a0a0a,0_0_0_1px_#000080]`,
    status: `text-black ${shallow}`,
    statusError: `text-[#8b0000] font-bold ${shallow}`,
    scrollbar:
      "[&::-webkit-scrollbar]:w-[16px] [&::-webkit-scrollbar-track]:bg-[conic-gradient(#ffffff_25%,#c0c0c0_0_50%,#ffffff_0_75%,#c0c0c0_0)] [&::-webkit-scrollbar-track]:bg-size-[2px_2px] [&::-webkit-scrollbar-thumb]:bg-[#c0c0c0] [&::-webkit-scrollbar-thumb]:shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#dfdfdf,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[16px] [&::-webkit-scrollbar-button:single-button]:bg-[#c0c0c0] [&::-webkit-scrollbar-button:single-button]:shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#dfdfdf,inset_-2px_-2px_#808080,inset_2px_2px_#ffffff] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win98/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win98/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#808080_#dfdfdf]",
  },
  glyphs: {
    check: pixelCheck,
    // Even sizes in the even buttons, so no pixel falls between two pixels of the screen.
    minimize: pixelGlyph(".", ".", ".", ".", ".", ".", "######..", "######.."),
    maximize: pixelGlyph(
      "########",
      "########",
      "#......#",
      "#......#",
      "#......#",
      "#......#",
      "#......#",
      "########",
    ),
    close: pixelGlyph(
      "##....##",
      ".##..##.",
      "..####..",
      "...##...",
      "..####..",
      ".##..##.",
      "##....##",
      ".",
    ),
    taskbarClose: pixelGlyph(
      "##....##",
      ".##..##.",
      "..####..",
      "...##...",
      "..####..",
      ".##..##.",
      "##....##",
    ),
    previous: pixelGlyph("...#", "..##", ".###", "####", ".###", "..##", "...#"),
    next: pixelGlyph("#...", "##..", "###.", "####", "###.", "##..", "#..."),
    play: pixelGlyph(
      "#....",
      "##...",
      "###..",
      "####.",
      "#####",
      "####.",
      "###..",
      "##...",
      "#....",
    ),
    stop: pixelGlyph("#######", "#######", "#######", "#######", "#######", "#######", "#######"),
  },
  themeSwitcher: {
    kind: `${raised} hover:bg-[#cacaca] ${pressedWhileActive} ${dottedFocus}`,
    kindOpen: `${pressedIn} ${dottedFocus}`,
  },
  project: {
    title: "text-[18px] font-bold [font-family:Arial,sans-serif]",
    label: "font-bold",
    image: `bg-[#808080] ${sunken}`,
    pictureBar: `bg-[#c0c0c0] text-black ${shallow}`,
    tag: `bg-[#c0c0c0] text-black ${shallow}`,
    link: `${raised} ${pressedWhileActive} ${dottedFocus}`,
    description: `bg-white text-[13px] text-black [font-family:Arial,sans-serif] ${sunken}`,
    duration: `bg-[#c0c0c0] text-black ${shallow}`,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} hover:text-[#000080]`,
    tabChosen: tab,
    page: "bg-[#c0c0c0] text-black shadow-[inset_-1px_-1px_#0a0a0a,inset_1px_1px_#ffffff,inset_-2px_-2px_#808080]",
    arrow: `${raised} ${pressedWhileActive} disabled:text-[#808080]`,
  },
  taskbar: {
    edge: "bottom",
    bar: "bg-[#c0c0c0] text-[14px] text-black shadow-[inset_0_1px_#dfdfdf,inset_0_2px_#ffffff]",
    startButton: `${raised} ${dottedFocus} font-bold`,
    startButtonOpen:
      "bg-[#c0c0c0] font-bold text-black shadow-[inset_-1px_-1px_#ffffff,inset_1px_1px_#0a0a0a,inset_-2px_-2px_#dfdfdf,inset_2px_2px_#808080]",
    startLabel: "",
    separator:
      "h-[30px] w-[5px] flex-none border-l border-l-[#808080] shadow-[inset_1px_0_#ffffff,inset_-3px_0_#c0c0c0,inset_3px_0_#dfdfdf]",
    windowButton: raised,
    windowButtonActive: pressedIn,
    windowCloseButton: "text-black [&>svg]:hover:text-[#8b0000]",
    tray: `bg-[#c0c0c0] text-black ${shallow}`,
  },
  startMenu: {
    panel: windowEdge,
    bannerSide: "left",
    banner:
      "bg-linear-to-t from-[#0f78c0] to-[#000080] px-[2px] py-[6px] text-[18px] leading-none font-bold tracking-[-0.5px] text-white [font-family:Arial,sans-serif]",
    list: "",
    item: "text-black hover:bg-[#000080] hover:text-white focus-visible:bg-[#000080] focus-visible:text-white focus-visible:outline-none",
    separator: `mx-[2px] my-[3px] ${etchedLine}`,
  },
  icons: {
    files: {
      "start-button": "/icons/Win98/TaskbarLogo.png",
      "theme-switcher": "/icons/Win98/ThemeSwitcher.png",
      about: "/icons/Win98/About.png",
      contact: "/icons/Win98/Contact.png",
      notepad: "/icons/Win98/Notepad.png",
      "admin-login": "/icons/Win98/Login.png",
      project: "/icons/Win98/Project.png",
    },
    className: "[image-rendering:pixelated]",
  },
  sounds: { error: "/sounds/win95.mp3" },
};
