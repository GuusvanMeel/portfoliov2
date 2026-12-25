import { pixelGlyph } from "@/features/theme/pixelGlyph";
import { pixelCheck } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Mac OS 8".

const button =
  "rounded-[4px] border border-black bg-[#dddddd] text-black shadow-[inset_-1px_-1px_#777777,inset_-2px_-2px_#aaaaaa,inset_1px_1px_#dddddd,inset_2px_2px_#ffffff] enabled:active:bg-[#666666] enabled:active:text-white enabled:active:shadow-[inset_-1px_-1px_#888888,inset_-2px_-2px_#777777,inset_1px_1px_#444444,inset_2px_2px_#555555] focus-visible:outline-2 focus-visible:outline-[#333399] focus-visible:outline-offset-1 disabled:text-[#5c5c5c]";
const titleBox =
  "border border-[#222222] bg-linear-to-br from-[#999999] to-[#ffffff] text-black shadow-[inset_1px_1px_#cccccc,inset_-1px_-1px_#888888,0_0_0_1px_#cccccc,1px_1px_0_1px_#ffffff,0_0_0_3px_#cccccc]";
const pressedBox = "active:from-[#555555] active:to-[#aaaaaa]";
const inset = "shadow-[-1px_-1px_#999999,1px_1px_#ffffff]";

// A folder tab: the slanted sides are two leaning strips behind the name.
const tab =
  "relative isolate text-black shadow-[inset_0_1px_#000000] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif] before:absolute before:inset-y-0 before:left-[-9px] before:-z-1 before:w-[14px] before:origin-bottom before:skew-x-[-20deg] before:rounded-tl-[4px] before:border-t before:border-l before:border-black before:bg-inherit after:absolute after:inset-y-0 after:right-[-9px] after:-z-1 after:w-[14px] after:origin-bottom after:skew-x-[20deg] after:rounded-tr-[4px] after:border-t after:border-r after:border-black after:bg-inherit focus-visible:outline-2 focus-visible:outline-[#333399] focus-visible:outline-offset-[-3px]";

export const classicMac: ThemeDefinition = {
  system: { name: "Mac OS 8", family: "macintosh", year: 1997 },
  metrics: {
    "--taskbar-height": "36px",
    "--taskbar-padding": "0 8px",
    "--taskbar-gap": "4px",
    "--taskbar-entry-height": "34px",
    "--taskbar-entry-width": "210px",
    "--taskbar-icon-size": "22px",
    "--start-button-height": "34px",
    "--start-button-padding": "0 14px 0 10px",
    "--start-icon-size": "24px",
    "--start-menu-width": "230px",
    "--start-menu-padding": "3px 0",
    "--start-menu-item-padding": "5px 14px",
    "--start-menu-icon-size": "24px",
    "--window-padding": "0 5px 5px",
    "--window-content-margin": "0",
    "--window-content-padding": "12px",
    "--title-bar-height": "22px",
    "--title-bar-margin": "0 -4px",
    "--title-bar-padding": "5px 5px",
    "--title-bar-gap": "8px",
    "--title-margin": "-3px auto",
    "--title-icon-size": "16px",
    "--title-button-width": "13px",
    "--title-button-height": "13px",
    "--desktop-icon-size": "48px",
    "--button-height": "22px",
    "--button-min-width": "70px",
    "--field-height": "22px",
    "--version-tab-height": "23px",
    "--version-tab-padding": "0 5px",
    "--version-tab-gap": "15px",
    "--version-list-margin": "0 11px",
    "--version-page-padding": "8px",
  },
  desktop: {
    background:
      "bg-[#666699] bg-[conic-gradient(#6d6da1_25%,#666699_0_50%,#6d6da1_0_75%,#666699_0)] bg-size-[4px_4px]",
    text: "text-[12px] text-black [font-family:'GuusOS_Chicago',Charcoal,Geneva,Verdana,sans-serif]",
    iconImageSelected: "[filter:brightness(0.5)]",
    iconLabel: "bg-white text-[11px] text-black [font-family:Geneva,Verdana,sans-serif]",
    iconLabelSelected: "bg-black text-[11px] text-white [font-family:Geneva,Verdana,sans-serif]",
  },
  window: {
    frame:
      "border border-black bg-[#cccccc] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#999999,1px_1px_#000000]",
    frameInactive: "border border-[#555555] bg-[#dddddd] text-black",
    titleBar:
      "bg-[repeating-linear-gradient(180deg,#ffffff_0_1px,#777777_1px_2px)] bg-clip-content",
    titleBarInactive: "",
    titleIcon: "hidden",
    title: "bg-[#cccccc] px-[8px] text-black",
    titleInactive: "px-[8px] text-[#555555]",
    content: `border border-black bg-white text-black [font-family:Geneva,Verdana,sans-serif] ${inset}`,
    ghost: {
      kind: "outline",
      className:
        "border-2 border-dotted border-black shadow-[0_0_0_1px_#ffffff,inset_0_0_0_1px_#ffffff]",
    },
  },
  controls: {
    button: `${button} [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]`,
    defaultButton: `${button} m-[4px] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif] ring-3 ring-black ring-offset-1 ring-offset-[#dddddd]`,
    windowButton: `${titleBox} ${pressedBox}`,
    maximizeButton: "hidden",
    closeButton: `${titleBox} ${pressedBox} order-first`,
    windowButtonInactive: "opacity-0 hover:opacity-100 focus-visible:opacity-100",
    textField:
      "border border-black bg-white text-black shadow-[-1px_-1px_#999999,1px_1px_#ffffff] focus:outline-2 focus:outline-[#333399]",
    status: "border border-black bg-[#eeeeee] text-black",
    statusError: "border border-black bg-[#eeeeee] text-[#990000]",
    scrollbar:
      "[&::-webkit-scrollbar]:w-[16px] [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-l-black [&::-webkit-scrollbar-track]:bg-[#aaaaaa] [&::-webkit-scrollbar-track]:shadow-[inset_2px_2px_#888888] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-[#9999ff] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/classicMac/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_1px_1px_#ccccff,inset_-1px_-1px_#6666cc] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[16px] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/classicMac/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/classicMac/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#9999ff_#aaaaaa]",
  },
  glyphs: {
    check: pixelCheck,
    minimize: pixelGlyph("###########", "...........", "###########"),
    maximize: pixelGlyph("#######", "#.....#", "#.....#", "#.....#", "#.....#", "#######"),
    // The close box of Mac OS 8 is empty.
    close: { width: 1, height: 1, path: "" },
    taskbarClose: pixelGlyph(
      "#.....#",
      ".#...#.",
      "..#.#..",
      "...#...",
      "..#.#..",
      ".#...#.",
      "#.....#",
    ),
    previous: pixelGlyph(
      "....#",
      "...##",
      "..###",
      ".####",
      "#####",
      ".####",
      "..###",
      "...##",
      "....#",
    ),
    next: pixelGlyph(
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
    kind: `${button} hover:bg-[#cccccc]`,
    kindOpen:
      "rounded-[4px] border border-black bg-[#666666] text-white shadow-[inset_-1px_-1px_#888888,inset_-2px_-2px_#777777,inset_1px_1px_#444444,inset_2px_2px_#555555] focus-visible:outline-2 focus-visible:outline-[#333399] focus-visible:outline-offset-1",
  },
  project: {
    title: "text-[18px] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    label: "[font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    image: "border border-black bg-[#eeeeee]",
    pictureBar:
      "border border-black bg-[#dddddd] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#aaaaaa]",
    tag: "border border-[#777777] bg-[#eeeeee] text-black",
    link: `${button} [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]`,
    description: "border border-black bg-white text-black",
    duration: "border border-[#777777] bg-[#eeeeee] text-black",
  },
  versions: {
    row: "",
    // The clear line at the bottom leaves the line of the page free.
    tab: `${tab} border-b border-transparent bg-[#bbbbbb] bg-clip-padding hover:bg-[#cccccc]`,
    tabChosen: `${tab} z-1 bg-[#eeeeee]`,
    page: "border border-black bg-[#eeeeee] text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "border-b border-black bg-[#dddddd] text-[15px] text-black shadow-[inset_0_1px_#ffffff,inset_0_-1px_#aaaaaa]",
    startButton:
      "text-black focus-visible:outline-2 focus-visible:outline-[#333399] focus-visible:outline-offset-[-2px]",
    startButtonOpen: "bg-[#333399] text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:bg-[#cccccc]",
    windowButtonActive: "bg-[#333399] text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel:
      "border border-black bg-[#dddddd] text-black shadow-[inset_1px_1px_#ffffff,inset_-1px_-1px_#aaaaaa,2px_2px_rgba(0,0,0,0.45)]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "text-black hover:bg-[#333399] hover:text-white focus-visible:bg-[#333399] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[4px] h-[2px] border-t border-t-[#888888] border-b border-b-[#ffffff]",
  },
  icons: {
    files: {
      "start-button": "/icons/classicMac/TaskbarLogo.png",
      "theme-switcher": "/icons/classicMac/ThemeSwitcher.png",
      about: "/icons/classicMac/About.png",
      contact: "/icons/classicMac/Contact.png",
      notepad: "/icons/classicMac/Notepad.png",
      "admin-login": "/icons/classicMac/Login.png",
      project: "/icons/classicMac/Project.png",
    },
    className: "[image-rendering:pixelated]",
  },
  sounds: { error: "/sounds/classicMac.mp3" },
};
