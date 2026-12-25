import { iconFiles } from "@/features/theme/themes/shared";
import { macOsX } from "@/features/theme/themes/macOsX";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Mac OS X Leopard". The controls are still those of Aqua; the
// pinstripes made place for one grey surface.

const field = "border border-[#a0a0a0] border-t-[#6e6e6e] bg-white text-black";
const blue = "bg-[linear-gradient(180deg,#3f6fe0,#1c49c8)]";

const tab =
  "border-b border-transparent bg-clip-padding text-black first:rounded-l-[4px] last:rounded-r-[4px] focus-visible:outline-3 focus-visible:outline-[#5a9ae0] focus-visible:outline-offset-[-3px]";

export const macLeopard: ThemeDefinition = {
  ...macOsX,
  system: { name: "Mac OS X Leopard", family: "macintosh", year: 2007 },
  metrics: { ...macOsX.metrics, "--title-bar-height": "24px", "--start-icon-size": "26px" },
  desktop: {
    background: "bg-[#2b1a4f] bg-[url('/wallpapers/macLeopard.svg')] bg-cover bg-center",
    text: "text-[12px] text-black [font-family:'Lucida_Grande','Lucida_Sans_Unicode','DejaVu_Sans',sans-serif]",
    iconImageSelected: "[filter:drop-shadow(0_0_1px_#ffffff)_brightness(0.8)]",
    iconLabel:
      "rounded-[8px] bg-[#150b2f99] text-white [text-shadow:0_1px_3px_#000000,0_1px_2px_#000000]",
    iconLabelSelected: "rounded-[8px] bg-[#1c49c8] text-white",
  },
  window: {
    ...macOsX.window,
    frame:
      "overflow-hidden rounded-t-[5px] bg-[#ededed] shadow-[0_0_0_1px_#00000050,0_14px_36px_8px_#000000a0]",
    frameInactive:
      "overflow-hidden rounded-t-[5px] bg-[#ededed] shadow-[0_0_0_1px_#00000040,0_6px_16px_2px_#00000066]",
    titleBar:
      "border-b border-[#515151] bg-[linear-gradient(180deg,#d2d2d2,#a7a7a7)] shadow-[inset_0_1px_#ececec]",
    titleBarInactive: "border-b border-[#9d9d9d] bg-[linear-gradient(180deg,#ececec,#d8d8d8)]",
    title: "text-[13px] text-black [text-shadow:0_1px_#ffffff80]",
    titleInactive: "text-[13px] text-[#5f5f5f]",
    content: "bg-[#ededed] text-black",
  },
  controls: { ...macOsX.controls, textField: `${field} focus:outline-3 focus:outline-[#6f9fe8]` },
  project: {
    ...macOsX.project,
    pictureBar:
      "rounded-[4px] border border-[#8f8f8f] bg-[linear-gradient(180deg,#fdfdfd,#cfcfcf)] text-black",
    description: `${field} text-[13px]`,
    duration: "rounded-full border border-[#a0a0a0] bg-[#f7f7f7] text-black",
  },
  versions: {
    ...macOsX.versions,
    row: "",
    tab: `${tab} bg-[linear-gradient(180deg,#ffffff,#f1f1f1_50%,#e4e4e4_50%,#f4f4f4)] shadow-[inset_0_0_0_1px_#8a8a8a] hover:brightness-95`,
    tabChosen: `${tab} bg-[linear-gradient(180deg,#a9a9a9,#c2c2c2)] shadow-[inset_0_0_0_1px_#6e6e6e,inset_0_2px_3px_#00000050]`,
    page: "rounded-[4px] border border-[#b4b4b4] bg-[#e3e3e3] text-black",
  },
  taskbar: {
    ...macOsX.taskbar,
    bar: "bg-[linear-gradient(180deg,#fbfbfd,#d5d6de)] text-[15px] text-black shadow-[0_1px_0_#00000080,0_2px_6px_#00000070]",
    startButtonOpen: `${blue} font-bold text-white`,
    windowButtonActive: `${blue} text-white`,
    windowButton: "text-black hover:bg-[#ffffffb0]",
  },
  startMenu: {
    ...macOsX.startMenu,
    panel:
      "rounded-b-[6px] bg-[#f6f6f8] text-black shadow-[0_0_0_1px_#00000033,0_8px_18px_#00000090]",
    item: "text-black hover:bg-[linear-gradient(180deg,#3f6fe0,#1c49c8)] hover:text-white focus-visible:bg-[linear-gradient(180deg,#3f6fe0,#1c49c8)] focus-visible:text-white focus-visible:outline-none",
    separator: "my-[5px] h-px bg-[#d5d5d5]",
  },
  icons: { files: iconFiles("macLeopard"), className: "" },
  sounds: { error: "/sounds/macOsX.mp3" },
};
