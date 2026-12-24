import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Macintosh System 1". Only black and white.

const focus =
  "focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-2";
const box = "border border-black bg-white text-black";
const button = `rounded-[8px] ${box} ${focus} [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif] enabled:active:bg-black enabled:active:text-white disabled:text-[#606060]`;
const titleButton =
  "border border-black bg-white text-black shadow-[0_0_0_1px_#ffffff] active:bg-black active:text-white focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2";
const inverted =
  "text-black hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-none";
const frame = "border border-black bg-white shadow-[1px_1px_#000000]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "bg-white text-black focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black focus-visible:outline-offset-[-4px]";

export const macSystem1: ThemeDefinition = {
  system: { name: "Macintosh System 1", family: "macintosh", year: 1984 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-padding": "0 10px",
    "--taskbar-entry-height": "35px",
    "--start-button-height": "35px",
    "--start-button-padding": "0 10px",
    "--start-icon-size": "20px",
    "--start-menu-padding": "2px 0",
    "--start-menu-item-padding": "4px 14px",
    "--title-bar-height": "19px",
    "--title-bar-padding": "0 8px",
    "--title-button-width": "11px",
    "--title-button-height": "11px",
    "--button-height": "22px",
    "--button-min-width": "70px",
    "--field-height": "23px",
  },
  desktop: {
    background:
      "bg-[conic-gradient(#ffffff_25%,#000000_0_50%,#ffffff_0_75%,#000000_0)] bg-size-[2px_2px]",
    text: "text-[12px] text-black [font-family:Geneva,Verdana,'DejaVu_Sans',sans-serif]",
    iconImageSelected: "[filter:invert(1)]",
    iconLabel: "bg-white text-black",
    iconLabelSelected: "bg-black text-white",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar:
      "border-b border-black bg-white bg-[repeating-linear-gradient(180deg,#000000_0_1px,#ffffff_1px_2px)] bg-size-[calc(100%-4px)_11px] bg-[position:50%_50%] bg-no-repeat",
    titleBarInactive: "border-b border-black bg-white",
    titleIcon: "hidden",
    title:
      "bg-white px-[7px] text-[12px] text-black [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    titleInactive:
      "px-[7px] text-[12px] text-[#404040] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    content: "bg-white text-black",
    ghost: { kind: "outline", className: "border border-dotted border-black bg-transparent" },
  },
  controls: {
    button,
    defaultButton: `${button} m-[4px] shadow-[0_0_0_1px_#ffffff,0_0_0_4px_#000000] focus-visible:outline-offset-5`,
    windowButton: titleButton,
    maximizeButton: "hidden",
    closeButton: `${titleButton} order-first`,
    windowButtonInactive: "opacity-0 hover:opacity-100 focus-visible:opacity-100",
    textField: `${box} outline-none focus:shadow-[0_0_0_1px_#000000]`,
    status: box,
    statusError: "border-2 border-black bg-white text-black",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l [&::-webkit-scrollbar-track]:border-black [&::-webkit-scrollbar-track]:bg-[conic-gradient(#ffffff_75%,#000000_0)] [&::-webkit-scrollbar-track]:bg-size-[2px_2px] [&::-webkit-scrollbar-thumb]:border [&::-webkit-scrollbar-thumb]:border-r-0 [&::-webkit-scrollbar-thumb]:border-black [&::-webkit-scrollbar-thumb]:bg-white [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/macSystem1/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/macSystem1/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#000000_#ffffff]`,
  },
  glyphs: {
    ...pixelGlyphs,
    minimize: pixelGlyph("#####"),
    maximize: pixelGlyph("#"),
    // The close box is empty.
    close: { width: 1, height: 1, path: "" },
  },
  themeSwitcher: {
    kind: `${box} ${focus} hover:shadow-[0_0_0_1px_#000000] active:bg-black active:text-white`,
    kindOpen: `border border-black bg-black text-white ${focus}`,
  },
  project: {
    title: "text-[17px] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    label: "text-[12px] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    image: box,
    pictureBar: box,
    tag: `rounded-[5px] ${box}`,
    link: button,
    description: box,
    duration: box,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000] hover:shadow-[inset_0_3px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000]`,
    tabChosen: `${tab} shadow-[inset_0_1px_#000000,inset_1px_0_#000000,inset_-1px_0_#000000]`,
    page: "border border-black bg-white text-black",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "border-b border-black bg-white text-[14px] text-black [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    startButton:
      "text-black focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-4px]",
    startButtonOpen: "bg-black text-white",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-black hover:underline",
    windowButtonActive: "bg-black text-white",
    windowCloseButton: "",
    tray: "text-black",
  },
  startMenu: {
    panel:
      "border border-t-0 border-black bg-white text-[13px] shadow-[1px_1px_#000000] [font-family:'GuusOS_Chicago',Charcoal,Geneva,sans-serif]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: inverted,
    separator: "my-[5px] border-t border-dotted border-black",
  },
  icons: { files: iconFiles("macSystem1"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/macSystem1.mp3" },
};
