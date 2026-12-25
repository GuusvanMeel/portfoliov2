import { smoothCheck } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows XP".

const button =
  "rounded-[3px] border border-[#003c74] bg-[linear-gradient(180deg,#ffffff,#ecebe5_86%,#d8d0c4)] text-black enabled:hover:shadow-[inset_-1px_1px_#fff0cf,inset_1px_2px_#fdd889,inset_-2px_2px_#fbc761,inset_2px_-2px_#e5a01a] enabled:active:bg-[linear-gradient(180deg,#cdcac3,#e3e3db_8%,#e5e5de_94%,#f2f2f1)] enabled:active:shadow-none focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px] disabled:text-[#68675c]";
const titleButton =
  "rounded-[3px] border border-white text-white focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white focus-visible:outline-offset-[-4px]";
const blueGloss =
  "bg-[radial-gradient(circle_at_90%_90%,#0054e9_0%,#2263d5_55%,#4479e4_70%,#a3bbec_90%,#ffffff_100%)] shadow-[inset_0_-1px_2px_1px_#4646ff]";
const kind =
  "rounded-[3px] border text-black focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";
const field = "border border-[#7f9db9] bg-white text-black";

// A tab that is not chosen ends 2 px lower and leaves the line of the page free.
const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "text-black focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";

export const winXp: ThemeDefinition = {
  system: { name: "Windows XP", family: "windows", year: 2001 },
  metrics: {
    "--taskbar-height": "40px",
    "--taskbar-padding": "0",
    "--taskbar-gap": "4px",
    "--taskbar-entry-height": "32px",
    "--taskbar-entry-width": "200px",
    "--taskbar-icon-size": "22px",
    "--start-button-height": "40px",
    "--start-button-padding": "0 26px 2px 12px",
    "--start-icon-size": "26px",
    "--start-menu-width": "250px",
    "--start-menu-padding": "0 2px 2px",
    "--start-menu-item-padding": "5px 8px",
    "--start-menu-icon-size": "32px",
    "--window-padding": "0 3px 3px",
    "--window-content-margin": "0",
    "--window-content-padding": "12px",
    "--title-bar-height": "29px",
    "--title-bar-margin": "0 -3px",
    "--title-bar-padding": "1px 5px 0 7px",
    "--title-bar-gap": "2px",
    "--title-margin": "0 auto 0 3px",
    "--title-icon-size": "16px",
    "--title-button-width": "21px",
    "--title-button-height": "21px",
    "--desktop-icon-size": "48px",
    "--button-height": "23px",
    "--button-min-width": "75px",
    "--field-height": "22px",
    "--version-tab-height": "24px",
    "--version-tab-padding": "0 10px",
    "--version-tab-gap": "2px",
    "--version-list-margin": "0 2px",
    "--version-page-padding": "8px",
  },
  desktop: {
    background: "bg-[url('/wallpapers/WinXP.jpg')] bg-cover bg-center",
    text: "text-[11px] text-black [font-family:Tahoma,Verdana,sans-serif]",
    iconImageSelected: "[filter:brightness(0.75)_sepia(0.4)_hue-rotate(180deg)_saturate(2.2)]",
    iconLabel: "text-white [text-shadow:1px_1px_2px_#000000,0_0_2px_#000000]",
    iconLabelSelected: "bg-[#316ac5] text-white",
  },
  window: {
    frame:
      "rounded-t-[8px] bg-[#ece9d8] shadow-[inset_-1px_-1px_#00138c,inset_1px_1px_#0831d9,inset_-2px_-2px_#001ea0,inset_2px_2px_#166aee,inset_-3px_-3px_#003bda,inset_3px_3px_#0855dd]",
    frameInactive:
      "rounded-t-[8px] bg-[#ece9d8] shadow-[inset_-1px_-1px_#4a5fae,inset_1px_1px_#6b84d6,inset_-3px_-3px_#5a74c8,inset_3px_3px_#6b84d6]",
    titleBar:
      "rounded-t-[8px] bg-[linear-gradient(180deg,#0997ff,#0053ee_8%,#0050ee_40%,#0066ff_88%,#0066ff_93%,#005bff_95%,#003dd7_96%,#003dd7)] shadow-[inset_1px_0_#0831d9,inset_-1px_0_#001ea0]",
    titleBarInactive:
      "rounded-t-[8px] bg-[linear-gradient(180deg,#7d97e2,#5672c4_8%,#5672c4_40%,#5570c2_88%,#5570c2_93%,#5672c4_95%,#4a64b4_96%,#4a64b4)]",
    titleIcon: "",
    title:
      "text-[13px] font-bold text-white [font-family:'Trebuchet_MS',Tahoma,sans-serif] [text-shadow:1px_1px_#0f1089]",
    titleInactive:
      "text-[13px] font-bold text-white [font-family:'Trebuchet_MS',Tahoma,sans-serif]",
    content: "bg-[#ece9d8] text-black",
    ghost: { kind: "translucent", className: "opacity-75" },
  },
  controls: {
    button,
    defaultButton: `${button} shadow-[inset_-1px_1px_#cee7ff,inset_1px_2px_#98b8ea,inset_-2px_2px_#bcd4f6,inset_1px_-1px_#89ade4,inset_2px_-2px_#89ade4]`,
    windowButton: `${titleButton} ${blueGloss} hover:brightness-120 active:brightness-85`,
    maximizeButton: `${titleButton} ${blueGloss} [&>svg]:opacity-50 brightness-95`,
    closeButton: `${titleButton} bg-[radial-gradient(circle_at_90%_90%,#cc4600_0%,#dc6527_55%,#cd7546_70%,#ffccb2_90%,#ffffff_100%)] shadow-[inset_0_-1px_2px_1px_#da4600] hover:brightness-120 active:brightness-85`,
    windowButtonInactive: "opacity-60",
    textField: `${field} focus:outline-1 focus:outline-[#316ac5]`,
    status: "border border-black bg-[#ffffe1] text-black",
    statusError: "border border-[#a80000] bg-[#ffffe1] text-[#a80000]",
    scrollbar:
      "[&::-webkit-scrollbar]:w-[17px] [&::-webkit-scrollbar-track]:bg-linear-to-r [&::-webkit-scrollbar-track]:from-[#eeede5] [&::-webkit-scrollbar-track]:to-[#fefefb] [&::-webkit-scrollbar-thumb]:rounded-[2px] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-white [&::-webkit-scrollbar-thumb]:bg-[#c8d6fb] [&::-webkit-scrollbar-thumb]:bg-[url('/scrollbars/WinXP/grip.svg')] [&::-webkit-scrollbar-thumb]:bg-center [&::-webkit-scrollbar-thumb]:bg-no-repeat [&::-webkit-scrollbar-thumb]:shadow-[inset_-3px_0_#bad1fc,inset_1px_1px_#b7caf5] [&::-webkit-scrollbar-button:single-button]:block [&::-webkit-scrollbar-button:single-button]:h-[17px] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/WinXP/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/WinXP/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#c8d6fb_#f3f2ea]",
  },
  glyphs: {
    check: smoothCheck,
    minimize: { width: 13, height: 13, path: "M1 9h7v3H1z" },
    maximize: { width: 13, height: 13, path: "M1 1h11v11H1zM2.5 4v6.5h8V4z" },
    close: {
      width: 13,
      height: 13,
      path: "M2.5 1l4 4 4-4L12 2.5l-4 4 4 4-1.5 1.5-4-4-4 4L1 10.5l4-4-4-4z",
    },
    taskbarClose: {
      width: 9,
      height: 9,
      path: "M1.4 0L4.5 3.1 7.6 0 9 1.4 5.9 4.5 9 7.6 7.6 9 4.5 5.9 1.4 9 0 7.6l3.1-3.1L0 1.4z",
    },
    previous: { width: 7, height: 10, path: "M5.5 0L7 1.5 3.5 5 7 8.5 5.5 10l-5-5z" },
    next: { width: 7, height: 10, path: "M1.5 0L0 1.5 3.5 5 0 8.5 1.5 10l5-5z" },
    play: { width: 9, height: 10, path: "M0 0l9 5-9 5z" },
    stop: { width: 9, height: 9, path: "M0 0h9v9H0z" },
  },
  themeSwitcher: {
    kind: `${kind} border-[#aca899] bg-[#ffffff] hover:border-[#316ac5] hover:bg-[#e3ebf8] active:bg-[#c1d2ee]`,
    kindOpen: `${kind} border-[#316ac5] bg-[#c1d2ee] font-bold shadow-[inset_0_0_0_1px_#316ac5]`,
  },
  project: {
    title: "text-[18px] font-bold text-[#0b3d91] [font-family:'Trebuchet_MS',Tahoma,sans-serif]",
    label: "font-bold text-[#0b3d91]",
    image: "border border-[#7f9db9] bg-white",
    pictureBar:
      "rounded-[3px] border border-[#d0ceba] bg-linear-to-b from-[#ffffff] to-[#ece9d8] text-black",
    tag: "rounded-[2px] border border-[#7f9db9] bg-linear-to-b from-[#ffffff] to-[#dbe9ff] text-black",
    link: button,
    description: `${field} text-[13px]`,
    duration: "rounded-[2px] border border-[#d0ceba] bg-[#fbfbf8] text-black",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} rounded-t-[5px] bg-[linear-gradient(180deg,#ffffff,#ecebe5_86%,#e1dfd5)] shadow-[inset_0_1px_#91a7b4,inset_1px_0_#91a7b4,inset_-1px_0_#91a7b4] hover:shadow-[inset_0_1px_#e68b2c,inset_0_3px_#ffc73c,inset_1px_0_#91a7b4,inset_-1px_0_#91a7b4]`,
    tabChosen: `${tab} rounded-t-[3px] bg-[#fcfcfe] shadow-[inset_0_1px_#e68b2c,inset_0_3px_#ffc73c,inset_1px_0_#919b9c,inset_-1px_0_#919b9c]`,
    page: "border border-[#919b9c] bg-[linear-gradient(180deg,#fcfcfe,#f4f3ee)] text-black",
    arrow:
      "rounded-[3px] border border-white bg-[linear-gradient(135deg,#e1eafe,#c3d3fd_50%,#aec8f7)] text-[#3a4b6b] shadow-[0_0_0_1px_#b4c8f6] enabled:hover:brightness-105 enabled:active:brightness-90 disabled:text-[#8f9bb3]",
  },
  taskbar: {
    edge: "bottom",
    bar: "bg-[linear-gradient(180deg,#1f2f86_0%,#3165c4_3%,#3682e5_6%,#4490e6_10%,#3883e5_12%,#2b71e0_15%,#2663da_18%,#235bd6_20%,#2258d5_23%,#2157d6_38%,#245ddb_54%,#2562df_86%,#245fdc_89%,#2158d4_92%,#1d4ec0_95%,#1941a5_98%)] text-[13px] text-white",
    startButton:
      "rounded-r-[10px] bg-[linear-gradient(180deg,#2f7a2b,#5eac56_5%,#37832f_12%,#38852f_45%,#358030_75%,#3c9136_88%,#256a22)] text-white shadow-[inset_0_-3px_4px_rgba(0,0,0,0.25),2px_0_5px_rgba(0,0,0,0.5)] hover:brightness-110 focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white focus-visible:outline-offset-[-4px]",
    startButtonOpen:
      "rounded-r-[10px] bg-[linear-gradient(180deg,#1d5a1a,#2d7429_12%,#2c7027_45%,#2a6d26_80%,#1d5a1a)] text-white shadow-[inset_0_3px_6px_rgba(0,0,0,0.5)]",
    startLabel:
      "text-[21px] font-bold italic [font-family:'Franklin_Gothic_Medium','Trebuchet_MS',sans-serif] [text-shadow:1px_1px_2px_rgba(0,0,0,0.6)]",
    separator: "w-[6px] flex-none",
    windowButton:
      "rounded-[2px] bg-[#2b6fe6] text-white shadow-[inset_-1px_0_rgba(0,0,0,0.3),inset_1px_1px_1px_rgba(255,255,255,0.35)] hover:bg-[#2f68d0]",
    windowButtonActive:
      "rounded-[2px] bg-[#1e52b7] text-white shadow-[inset_0_0_1px_1px_rgba(0,0,0,0.2),inset_1px_0_1px_rgba(0,0,0,0.7)]",
    windowCloseButton: "text-white hover:text-[#ffd9cc]",
    tray: "border-l border-[#1042af] bg-[linear-gradient(180deg,#0c59b9_1%,#139ee9_3%,#18b5f2_10%,#0f84da_14%,#0c74cc_19%,#0a6fc4_63%,#0b7fd6_81%,#0f9eed_88%,#119be9_91%,#1392e2_94%,#137ed7_97%,#095bc9_100%)] text-white shadow-[inset_1px_0_1px_#18bbff] [text-shadow:0_0_2px_#003a7a,0_1px_1px_#003a7a]",
  },
  startMenu: {
    panel:
      "rounded-t-[8px] bg-[#1b63d2] text-black shadow-[inset_0_0_0_1px_#0a3aa8,2px_4px_4px_rgba(0,0,0,0.5)]",
    bannerSide: "top",
    banner:
      "-mx-[2px] rounded-t-[8px] bg-[linear-gradient(180deg,#1868ce,#0e60cb_12%,#0e60cb_20%,#1164cf_32%,#1667cf_33%,#1b6cd3_47%,#1e70d9_54%,#2476dc_70%,#2a6fd0)] px-[10px] py-[13px] text-[14px] font-bold text-white [text-shadow:1px_1px_1px_#0b3d91]",
    list: "border-t-2 border-t-[#e59700] bg-white py-[4px]",
    item: "text-[#111111] hover:bg-[#2f71cd] hover:text-white focus-visible:bg-[#2f71cd] focus-visible:text-white focus-visible:outline-none",
    separator:
      "mx-[8px] my-[3px] h-px bg-linear-to-r from-transparent via-[#b8b8b8] to-transparent",
  },
  icons: {
    files: {
      "start-button": "/icons/WinXP/TaskbarLogo.png",
      "theme-switcher": "/icons/WinXP/ThemeSwitcher.png",
      about: "/icons/WinXP/About.png",
      contact: "/icons/WinXP/Contact.png",
      notepad: "/icons/WinXP/Notepad.png",
      "admin-login": "/icons/WinXP/Login.png",
      project: "/icons/WinXP/Project.png",
    },
    className: "",
  },
  sounds: { error: "/sounds/winXp.mp3" },
};
