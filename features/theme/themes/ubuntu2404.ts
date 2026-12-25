import { fedora } from "@/features/theme/themes/fedora";
import { iconFiles } from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Ubuntu 24.04". Also GNOME 46, with Ubuntu's own look, Yaru.

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#e95420] focus-visible:outline-offset-1";
const button = `rounded-[6px] border border-[#cdcdcd] bg-white text-[#3d3d3d] enabled:hover:bg-[#f5f5f5] enabled:active:bg-[#dedede] disabled:text-[#606060] ${focus}`;
const titleButton = `rounded-full bg-[#dedede] text-[#3d3d3d] hover:bg-[#d0d0d0] active:bg-[#bfbfbf] ${focus}`;
const card = "rounded-[6px] border border-[#d9d9d9] bg-white text-[#3d3d3d]";

const tab =
  "text-[#3d3d3d] focus-visible:outline-2 focus-visible:outline-[#e95420] focus-visible:outline-offset-[-4px]";

export const ubuntu2404: ThemeDefinition = {
  ...fedora,
  system: { name: "Ubuntu 24.04", family: "linux", year: 2024 },
  metrics: {
    ...fedora.metrics,
    // Three buttons here.
    "--title-bar-padding": "0 7px 0 85px",
  },
  desktop: {
    background: "bg-[#6b1f55] bg-[url('/wallpapers/ubuntu2404.svg')] bg-cover bg-center",
    text: "text-[13px] text-[#3d3d3d] [font-family:Ubuntu,'Ubuntu_Sans','Noto_Sans','Segoe_UI',sans-serif]",
    iconImageSelected: "rounded-[8px] bg-[#e9542055]",
    iconLabel: "rounded-[5px] bg-[#2c001ea6] text-white",
    iconLabelSelected: "rounded-[5px] bg-[#b83c12] text-white",
  },
  window: {
    ...fedora.window,
    title: "text-[13px] font-bold text-[#3d3d3d]",
    content: "bg-[#fafafa] text-[#3d3d3d]",
  },
  controls: {
    ...fedora.controls,
    button,
    defaultButton: `rounded-[6px] border border-[#a83810] bg-[#c0410f] text-white enabled:hover:bg-[#b33c0d] enabled:active:bg-[#96310a] ${focus}`,
    windowButton: titleButton,
    maximizeButton: "rounded-full bg-[#dedede] text-[#3d3d3d] [&>svg]:opacity-45",
    closeButton: titleButton,
    textField:
      "rounded-[6px] border border-[#cdcdcd] bg-white text-[#3d3d3d] outline-none focus:border-[#e95420] focus:shadow-[inset_0_0_0_1px_#e95420]",
  },
  glyphs: {
    ...fedora.glyphs,
    maximize: { width: 8, height: 8, path: "M0 0h8v8H0zM1.200 1.200v5.600h5.600V1.200z" },
  },
  themeSwitcher: {
    kind: `${card} hover:bg-[#f2f2f2] active:bg-[#dedede] ${focus}`,
    kindOpen: `rounded-[6px] border border-[#e95420] bg-[#fbe5dd] text-[#3d3d3d] shadow-[inset_0_0_0_1px_#e95420] ${focus}`,
  },
  project: {
    title: "text-[21px] font-bold",
    label: "font-bold text-[#5a5a5a]",
    image: "rounded-[6px] border border-[#d9d9d9] bg-[#ebebeb]",
    pictureBar: card,
    tag: "rounded-[5px] bg-[#77216f] text-white",
    link: button,
    description: card,
    duration: "rounded-[5px] border border-[#d9d9d9] bg-[#f2f2f2] text-[#3d3d3d]",
  },
  versions: {
    row: "rounded-t-[6px] bg-[#ebebeb]",
    tab: `${tab} hover:shadow-[inset_0_-4px_#b8b8b8]`,
    tabChosen: `${tab} shadow-[inset_0_-4px_#e95420]`,
    page: "rounded-b-[6px] border border-[#d5d5d5] bg-white text-[#3d3d3d]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    ...fedora.taskbar,
    bar: "bg-[#1b1b1b] font-bold text-[#f2f2f2]",
    windowButtonActive: "rounded-full bg-[#454545] text-white shadow-[inset_0_-2px_#e95420]",
  },
  startMenu: {
    ...fedora.startMenu,
    panel:
      "mt-[4px] rounded-[14px] bg-[#fafafa] font-normal text-[#3d3d3d] shadow-[0_0_0_1px_#0000002b,0_8px_24px_#00000070]",
    item: "rounded-[8px] text-[#3d3d3d] hover:bg-[#e4e4e4] focus-visible:bg-[#e4e4e4] focus-visible:outline-2 focus-visible:outline-[#e95420] focus-visible:outline-offset-[-2px]",
    separator: "mx-[10px] my-[5px] h-px bg-[#d9d9d9]",
  },
  icons: { files: iconFiles("ubuntu2404"), className: "" },
  sounds: { error: "/sounds/ubuntu2404.mp3" },
};
