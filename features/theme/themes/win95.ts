import { iconFiles } from "@/features/theme/themes/shared";
import { win98 } from "@/features/theme/themes/win98";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Windows 95". Windows 98 kept nearly all of it.

export const win95: ThemeDefinition = {
  ...win98,
  system: { name: "Windows 95", family: "windows", year: 1995 },
  window: {
    ...win98.window,
    titleBar: "bg-[#000080]",
    titleBarInactive: "bg-[#6a6a6a]",
    titleInactive: "font-bold text-[#ffffff]",
  },
  startMenu: {
    ...win98.startMenu,
    banner:
      "bg-[#808080] px-[2px] py-[6px] text-[20px] leading-none font-bold tracking-[-0.5px] text-[#c0c0c0] [font-family:'Arial_Narrow',Arial,sans-serif]",
  },
  icons: { files: iconFiles("Win95"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/win95.mp3" },
};
