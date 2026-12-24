import { smoothCheck } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 7".

const focus =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const buttonShape =
  "rounded-[3px] border bg-[linear-gradient(180deg,#f2f2f2_45%,#ebebeb_45%,#cfcfcf)] text-black shadow-[inset_0_0_0_1px_#ffffffcc] enabled:hover:border-[#3c7fb1] enabled:hover:bg-[linear-gradient(180deg,#eaf6fd_45%,#bee6fd_45%,#a7d9f5)] enabled:active:border-[#2c628b] enabled:active:bg-[linear-gradient(180deg,#e5f4fc,#c4e5f6_30%,#98d1ef_50%,#68b3db)] enabled:active:shadow-[inset_0_1px_3px_#00000055] disabled:text-[#606060]";
const button = `${buttonShape} ${focus} border-[#8e8f8f]`;
const kind = `rounded-[3px] border text-black ${focus}`;
const titleButton =
  "self-start border border-t-0 border-[#33475c] text-white shadow-[inset_0_0_0_1px_#ffffff88] [&>svg]:drop-shadow-[0_0_1px_#1c2b3a] focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white focus-visible:outline-offset-[-3px]";
const glassButton =
  "bg-[linear-gradient(180deg,#a9bfd4,#8ba6c0_50%,#5c7c9b_50%,#7f9db8)] hover:bg-[linear-gradient(180deg,#9fd0f5,#5fa9e0_50%,#1f6fb0_50%,#4fb4ec)] active:brightness-80";
const field = "border border-t-[#abadb3] border-x-[#dbdfe6] border-b-[#e3e9ef] bg-white text-black";

// A tab that is not chosen ends 2 px lower and leaves the line of the page free.
const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab = `text-black shadow-[inset_0_1px_#898c95,inset_1px_0_#898c95,inset_-1px_0_#898c95] ${focus}`;

export const win7: ThemeDefinition = {
  system: { name: "Windows 7", family: "windows", year: 2009 },
  metrics: {
    "--taskbar-height": "40px",
    "--taskbar-padding": "0 0 0 6px",
    "--taskbar-gap": "3px",
    "--taskbar-entry-height": "36px",
    "--taskbar-entry-width": "170px",
    "--taskbar-icon-size": "24px",
    "--start-button-height": "38px",
    "--start-button-padding": "0 6px 0 2px",
    "--start-icon-size": "36px",
    "--start-menu-width": "250px",
    "--start-menu-padding": "7px",
    "--start-menu-item-padding": "4px 8px",
    "--start-menu-icon-size": "32px",
    "--window-padding": "0 8px 8px",
    "--window-content-margin": "0",
    "--window-content-padding": "12px",
    "--title-bar-height": "29px",
    "--title-bar-margin": "0 -2px",
    "--title-bar-padding": "1px 0 0",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 5px",
    "--title-icon-size": "16px",
    "--title-button-width": "28px",
    "--title-button-height": "19px",
    "--desktop-icon-size": "48px",
    "--button-height": "23px",
    "--button-min-width": "75px",
    "--field-height": "23px",
    "--version-tab-height": "24px",
    "--version-tab-padding": "0 9px",
    "--version-tab-gap": "0px",
    "--version-list-margin": "0 2px",
    "--version-page-padding": "8px",
  },
  desktop: {
    background:
      "bg-[#0f5ea8] bg-[radial-gradient(ellipse_70%_60%_at_50%_55%,#8fdcf7_0%,#3aa5dc_30%,#1467b0_65%,#0a3c7c_100%)]",
    text: "text-[12px] text-black [font-family:'Segoe_UI',Tahoma,Verdana,sans-serif]",
    iconImageSelected: "[filter:brightness(1.1)]",
    iconLabel:
      "rounded-[3px] bg-[#06264f99] text-white [text-shadow:0_1px_3px_#000000,0_0_3px_#000000]",
    iconLabelSelected: "rounded-[3px] bg-[#1f5f9c] text-white shadow-[inset_0_0_0_1px_#9ccdf3]",
  },
  window: {
    frame:
      "rounded-[7px] border border-[#1b2a3a] bg-[linear-gradient(115deg,#b9d3ec,#a3c3e2_35%,#c4daef_50%,#a3c3e2_65%,#b2cee8)] shadow-[inset_0_0_0_1px_#ffffffb3,2px_2px_12px_2px_#00000080]",
    frameInactive:
      "rounded-[7px] border border-[#5a6876] bg-[#d3e0ee] shadow-[inset_0_0_0_1px_#ffffffb3,1px_1px_6px_1px_#00000040]",
    titleBar: "",
    titleBarInactive: "",
    titleIcon: "",
    title: "text-black [text-shadow:0_0_8px_#ffffff,0_0_8px_#ffffff,0_0_12px_#ffffff]",
    titleInactive: "text-[#3f3f3f]",
    content: "border border-[#5f7a94] bg-white text-black",
    ghost: { kind: "translucent", className: "opacity-85" },
  },
  controls: {
    button,
    defaultButton: `${buttonShape} ${focus} border-[#3c7fb1] outline-offset-0 [&:not(:hover)]:shadow-[inset_0_0_0_1px_#60ceff]`,
    windowButton: `${titleButton} ${glassButton} rounded-bl-[5px]`,
    maximizeButton: `${titleButton} border-l-0 bg-[linear-gradient(180deg,#b9cadb,#a3b8cc_50%,#8ea6bd_50%,#a3b8cc)] [&>svg]:opacity-50`,
    closeButton: `${titleButton} mr-[-1px] rounded-br-[5px] border-l-0 bg-[linear-gradient(180deg,#e0a197,#cf796a_50%,#b83a22_50%,#d5694f)] [--title-button-width:47px] hover:bg-[linear-gradient(180deg,#fb9d8b,#ee6d56_50%,#d42809_50%,#f5894f)] active:brightness-80`,
    windowButtonInactive: "opacity-55 hover:opacity-100 focus-visible:opacity-100",
    textField: `${field} rounded-[2px] hover:border-[#5794bf] focus:border-[#3d7bad] focus:outline-1 focus:outline-[#3d7bad]`,
    status:
      "rounded-[3px] border border-[#767676] bg-[#ffffff] text-[#3f3f3f] shadow-[2px_2px_3px_#00000040]",
    statusError:
      "rounded-[3px] border border-[#a80000] bg-[#ffffff] text-[#a80000] shadow-[2px_2px_3px_#00000040]",
    scrollbar:
      "[&::-webkit-scrollbar]:w-[17px] [&::-webkit-scrollbar-track]:bg-linear-to-r [&::-webkit-scrollbar-track]:from-[#e3e3e3] [&::-webkit-scrollbar-track]:to-[#f7f7f7] [&::-webkit-scrollbar-thumb]:rounded-[3px] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-[#8e8f8f] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/Win7/grip.svg'),linear-gradient(90deg,#f5f5f5_45%,#e3e3e3_45%,#cfcfcf)] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[17px] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/Win7/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/Win7/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#b4b4b4_#f0f0f0]",
  },
  glyphs: {
    check: smoothCheck,
    minimize: { width: 11, height: 9, path: "M0 5h11v3H0z" },
    maximize: { width: 11, height: 9, path: "M0 0h11v9H0zM2 3v4h7V3z" },
    close: {
      width: 11,
      height: 9,
      path: "M0 0h3.500l2 2.500L7.500 0H11L7.300 4.500 11 9H7.500l-2-2.500L3.500 9H0l3.700-4.500z",
    },
    taskbarClose: {
      width: 9,
      height: 9,
      path: "M1.400 0L4.500 3.100 7.600 0 9 1.400 5.900 4.500 9 7.600 7.600 9 4.500 5.900 1.400 9 0 7.600l3.100-3.100L0 1.400z",
    },
    previous: { width: 6, height: 10, path: "M6 0v10L0 5z" },
    next: { width: 6, height: 10, path: "M0 0l6 5-6 5z" },
    play: { width: 9, height: 10, path: "M0 0l9 5-9 5z" },
    stop: { width: 9, height: 9, path: "M0 0h9v9H0z" },
  },
  themeSwitcher: {
    kind: `${kind} border-[#d5dfe8] bg-[#ffffff] shadow-[inset_0_0_0_1px_#ffffffcc] hover:border-[#b8d6fb] hover:bg-[linear-gradient(180deg,#fafbfd,#ebf3fd)] active:bg-[linear-gradient(180deg,#dcebfc,#c1dbfc)]`,
    kindOpen: `${kind} border-[#3c7fb1] bg-[linear-gradient(180deg,#dcebfc,#c1dbfc)] shadow-[inset_0_0_0_1px_#3c7fb1,inset_0_2px_4px_1px_#00000030]`,
  },
  project: {
    title: "text-[20px] text-[#003399]",
    label: "text-[13px] text-[#003399]",
    image: "border border-[#abadb3] bg-[#f0f0f0]",
    pictureBar:
      "border border-[#b6bccc] bg-[linear-gradient(180deg,#f9fbfd,#eaf0f8_50%,#dde6f2_50%,#e4ecf6)] text-black",
    tag: "rounded-[2px] border border-[#b8d6fb] bg-[linear-gradient(180deg,#f8fbfe,#e0effd)] text-black",
    link: button,
    description: `${field} text-[13px]`,
    duration: "rounded-[2px] border border-[#d9d9d9] bg-[#f5f5f5] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[linear-gradient(180deg,#f2f2f2_45%,#ebebeb_45%,#cfcfcf)] hover:bg-[linear-gradient(180deg,#eaf6fd_45%,#bee6fd_45%,#a7d9f5)] hover:shadow-[inset_0_1px_#3c7fb1,inset_1px_0_#3c7fb1,inset_-1px_0_#3c7fb1]`,
    tabChosen: `${tab} bg-white`,
    page: "border border-[#898c95] bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-[#0b1a2a] bg-[linear-gradient(180deg,#4f6f8f,#2e4c6b_8%,#23405e_50%,#16304c_50%,#1d3a58)] text-white shadow-[inset_0_1px_#a9c4dc]",
    startButton:
      "rounded-full hover:brightness-125 hover:drop-shadow-[0_0_6px_#8fdcff] focus-visible:outline-1 focus-visible:outline-white",
    startButtonOpen: "rounded-full brightness-90 drop-shadow-[0_0_6px_#8fdcff]",
    startLabel: "sr-only",
    separator: "w-[4px] flex-none",
    windowButton:
      "rounded-[3px] border border-[#0b1a2a] bg-[linear-gradient(180deg,#4d6883,#3a5672_50%,#2a4662_50%,#365370)] text-white shadow-[inset_0_0_0_1px_#ffffff33] hover:bg-[linear-gradient(180deg,#567a9b,#41688a_50%,#2c5b83_50%,#33719f)]",
    windowButtonActive:
      "rounded-[3px] border border-[#0b1a2a] bg-[linear-gradient(180deg,#6b859e,#567390_50%,#436280_50%,#4f7090)] text-white shadow-[inset_0_0_0_1px_#ffffff80]",
    windowCloseButton: "text-white hover:text-[#ffc9bd]",
    tray: "border-l border-[#0b1a2a] text-white shadow-[inset_1px_0_#ffffff33]",
  },
  startMenu: {
    panel:
      "rounded-t-[7px] border border-[#0b1a2a] bg-[linear-gradient(180deg,#4f6f8f,#23405e_30%,#1d3a58)] shadow-[inset_0_0_0_1px_#ffffff66,2px_2px_10px_#00000080]",
    bannerSide: "none",
    banner: "",
    list: "rounded-[4px] border border-[#0b1a2a] bg-white py-[4px]",
    item: "rounded-[3px] text-black hover:bg-[linear-gradient(180deg,#f1f8fe,#cfe6fc)] hover:shadow-[inset_0_0_0_1px_#84acdd] focus-visible:bg-[linear-gradient(180deg,#f1f8fe,#cfe6fc)] focus-visible:shadow-[inset_0_0_0_1px_#84acdd] focus-visible:outline-none",
    separator: "mx-[8px] my-[4px] h-px bg-[#d6e5f5]",
  },
  icons: {
    files: {
      "start-button": "/icons/Win7/TaskbarLogo.png",
      "theme-switcher": "/icons/Win7/ThemeSwitcher.png",
      about: "/icons/Win7/About.png",
      contact: "/icons/Win7/Contact.png",
      notepad: "/icons/Win7/Notepad.png",
      "admin-login": "/icons/Win7/Login.png",
      project: "/icons/Win7/Project.png",
    },
    className: "",
  },
  sounds: { error: "/sounds/win7.mp3" },
};
