import { iconFiles } from "@/features/theme/themes/shared";
import { win7 } from "@/features/theme/themes/win7";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows Vista". Windows 7 kept its buttons, fields and tabs.

const focusOnDark =
  "focus-visible:outline-1 focus-visible:outline-dotted focus-visible:outline-white focus-visible:outline-offset-[-4px]";

export const winVista: ThemeDefinition = {
  ...win7,
  system: { name: "Windows Vista", family: "windows", year: 2007 },
  metrics: {
    ...win7.metrics,
    "--taskbar-gap": "4px",
    "--taskbar-entry-height": "34px",
    "--taskbar-icon-size": "18px",
    "--start-menu-width": "240px",
  },
  desktop: {
    background: "bg-[#0c3b45] bg-[url('/wallpapers/WinVista.svg')] bg-cover bg-center",
    text: win7.desktop.text,
    iconImageSelected: "[filter:brightness(1.15)]",
    iconLabel:
      "rounded-[3px] bg-[#04202899] text-white [text-shadow:0_1px_3px_#000000,0_0_3px_#000000]",
    iconLabelSelected: "rounded-[3px] bg-[#2d6b80] text-white shadow-[inset_0_0_0_1px_#a5d8e6]",
  },
  window: {
    ...win7.window,
    frame:
      "rounded-[8px] border border-[#10181c] bg-[linear-gradient(105deg,#a9bfc8,#8fa9b4_30%,#c3d4da_45%,#93adb8_60%,#a4bac3)] shadow-[inset_0_0_0_1px_#ffffffa0,2px_3px_14px_3px_#000000a0]",
    frameInactive:
      "rounded-[8px] border border-[#4c5a60] bg-[#c6d3d8] shadow-[inset_0_0_0_1px_#ffffffa0,1px_1px_7px_1px_#00000060]",
    content: "border border-[#43565e] bg-white text-black",
  },
  project: { ...win7.project, title: "text-[20px] text-[#0b4a8f]" },
  taskbar: {
    edge: "bottom",
    bar: "border-t border-black bg-[linear-gradient(180deg,#6d7679,#3b4447_10%,#22292b_48%,#050808_50%,#0c1213_80%,#26363b)] text-white",
    startButton: win7.taskbar.startButton,
    startButtonOpen: win7.taskbar.startButtonOpen,
    startLabel: "sr-only",
    separator: "w-[6px] flex-none",
    windowButton: `rounded-[3px] border border-[#000000] bg-[linear-gradient(180deg,#5a6366,#363e41_48%,#14191a_50%,#22292b)] text-white shadow-[inset_0_0_0_1px_#ffffff30] hover:bg-[linear-gradient(180deg,#647b84,#3f5a64_48%,#16323d_50%,#2b5d70)] ${focusOnDark}`,
    windowButtonActive:
      "rounded-[3px] border border-[#000000] bg-[linear-gradient(180deg,#2a3032,#14191a_48%,#030505_50%,#101617)] text-white shadow-[inset_0_0_0_1px_#ffffff20,inset_0_2px_4px_#000000]",
    windowCloseButton: "text-white hover:text-[#ffb3a0]",
    tray: "border-l border-[#00000080] text-white shadow-[inset_1px_0_#ffffff30]",
  },
  startMenu: {
    ...win7.startMenu,
    panel:
      "rounded-t-[7px] border border-black bg-[linear-gradient(180deg,#5b686d,#1f2a2e_25%,#0a1012)] shadow-[inset_0_0_0_1px_#ffffff50,2px_2px_12px_#000000a0]",
    list: "rounded-[4px] border border-[#0a1012] bg-white py-[4px]",
  },
  icons: { files: iconFiles("WinVista"), className: "" },
  sounds: { error: "/sounds/win7.mp3" },
};
