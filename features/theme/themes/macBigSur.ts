import { iconFiles } from "@/features/theme/themes/shared";
import { macYosemite } from "@/features/theme/themes/macYosemite";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "macOS Big Sur". Flat like Yosemite, with rounder shapes.

const focus =
  "focus-visible:outline-3 focus-visible:outline-[#7fb0ee] focus-visible:outline-offset-1";
const shape = "rounded-[6px] shadow-[0_0_0_0.5px_#00000030,0_1px_1.5px_#00000030]";
const button = `${shape} ${focus} bg-white text-[#262626] enabled:active:bg-[#e4e4e4] disabled:text-[#606060]`;
const card = "rounded-[8px] border border-[#e2e2e2] bg-white text-[#262626]";
const field = "rounded-[6px] border border-[#d4d4d4] bg-white text-[#262626]";
const item =
  "rounded-[5px] text-[13px] text-[#262626] hover:bg-[#0a64d8] hover:text-white focus-visible:bg-[#0a64d8] focus-visible:text-white focus-visible:outline-none";

const tab =
  "border-b border-transparent bg-clip-padding text-[#262626] first:rounded-l-[6px] last:rounded-r-[6px] focus-visible:outline-3 focus-visible:outline-[#7fb0ee] focus-visible:outline-offset-[-3px]";

export const macBigSur: ThemeDefinition = {
  ...macYosemite,
  system: { name: "macOS Big Sur", family: "macintosh", year: 2020 },
  metrics: {
    ...macYosemite.metrics,
    "--taskbar-entry-height": "32px",
    "--start-menu-padding": "6px",
    "--start-menu-item-padding": "4px 9px",
    "--title-bar-height": "28px",
    "--title-bar-padding": "0 71px 0 11px",
    "--button-height": "24px",
    "--field-height": "25px",
  },
  desktop: {
    background: "bg-[#c2466b] bg-[url('/wallpapers/macBigSur.svg')] bg-cover bg-center",
    text: "text-[12px] text-[#262626] [font-family:system-ui,'SF_Pro_Text','Helvetica_Neue',Arial,sans-serif]",
    iconImageSelected: "rounded-[8px] bg-[#00000040]",
    iconLabel: "rounded-[5px] bg-[#2a1238a6] text-white [text-shadow:0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[5px] bg-[#0a64d8] text-white",
  },
  window: {
    ...macYosemite.window,
    frame:
      "overflow-hidden rounded-[10px] bg-[#ececec] shadow-[0_0_0_1px_#00000030,0_18px_44px_4px_#00000080]",
    frameInactive:
      "overflow-hidden rounded-[10px] bg-[#ececec] shadow-[0_0_0_1px_#00000022,0_6px_18px_#00000050]",
    titleBar: "border-b border-[#d6d6d6] bg-[#f4f2f3]",
    titleBarInactive: "border-b border-[#e0e0e0] bg-[#ececec]",
    title: "text-[13px] font-bold text-[#333333]",
    titleInactive: "text-[13px] font-bold text-[#6b6b6b]",
    content: "bg-[#f5f5f5] text-[#262626]",
  },
  controls: {
    ...macYosemite.controls,
    button,
    defaultButton: `${shape} ${focus} bg-[linear-gradient(180deg,#2272df,#0a5fce)] text-white enabled:active:brightness-85`,
    textField: `${field} focus:border-[#6fa5e8] focus:outline-3 focus:outline-[#8fbaf0]`,
    status: card,
    statusError: "rounded-[8px] border border-[#d0413a] bg-white text-[#a8201a]",
  },
  themeSwitcher: {
    kind: `${card} hover:bg-[#ececec] active:bg-[#d6d6d6] ${focus}`,
    kindOpen: `rounded-[8px] border border-[#0a5fce] bg-[#0a64d8] text-white ${focus}`,
  },
  project: {
    title: "text-[20px] font-bold text-[#262626]",
    label: "text-[12px] font-bold text-[#5c5c5c]",
    image: "rounded-[8px] border border-[#e2e2e2] bg-white",
    pictureBar: card,
    tag: "rounded-full bg-[#dbe8fa] text-[#0b3d80]",
    link: button,
    description: `${card} text-[13px]`,
    duration: card,
  },
  versions: {
    row: "",
    tab: `${tab} bg-[#dedede] hover:bg-[#d2d2d2]`,
    tabChosen: `${tab} bg-white shadow-[inset_0_0_0_2px_#dedede,inset_0_-3px_#c8c8c8]`,
    page: "rounded-[8px] border border-[#e2e2e2] bg-[#efefef] text-[#262626]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    ...macYosemite.taskbar,
    bar: "bg-[#eee3ea] text-[14px] text-[#262626]",
    startButton:
      "rounded-[5px] font-bold text-[#262626] focus-visible:outline-2 focus-visible:outline-[#0a64d8] focus-visible:outline-offset-[-2px]",
    startButtonOpen: "rounded-[5px] bg-[#cfc0ca] font-bold text-[#262626]",
    windowButton: "rounded-[5px] text-[#262626] hover:bg-[#dccfd8]",
    windowButtonActive: "rounded-[5px] bg-[#cfc0ca] text-[#262626]",
  },
  startMenu: {
    ...macYosemite.startMenu,
    panel:
      "mt-[2px] rounded-[8px] bg-[#f2ecf0] text-[#262626] shadow-[0_0_0_1px_#00000026,0_10px_26px_#00000070]",
    item,
    separator: "mx-[9px] my-[5px] h-px bg-[#d5cbd2]",
  },
  icons: { files: iconFiles("macBigSur"), className: "" },
  sounds: { error: "/sounds/macBigSur.mp3" },
};
