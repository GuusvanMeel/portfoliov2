import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "GEOS 2.0". Two greys of the Commodore 64.

const focus =
  "focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-[#4f44d8] focus-visible:outline-offset-2";
const box = "border-2 border-[#575753] bg-[#efe9e7] text-[#4a4a46]";
const button = `${box} rounded-[3px] ${focus} enabled:hover:bg-[#4a4a46] enabled:hover:text-[#efe9e7] disabled:text-[#4a4a46]`;
const titleButton =
  "border-2 border-[#575753] bg-[#efe9e7] text-[#575753] hover:bg-[#575753] hover:text-[#efe9e7] focus-visible:outline-2 focus-visible:outline-[#4f44d8]";
const frame = "border-2 border-[#575753] bg-[#efe9e7] shadow-[0_2px_0_0_#efe9e7,0_4px_0_0_#575753]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "shadow-[inset_0_2px_#575753,inset_2px_0_#575753,inset_-2px_0_#575753] focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-[#4f44d8] focus-visible:outline-offset-[-5px]";

export const geos: ThemeDefinition = {
  system: { name: "GEOS 2.0", family: "other", year: 1988 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-padding": "0",
    "--taskbar-gap": "0",
    "--taskbar-entry-height": "34px",
    "--start-button-height": "34px",
    "--start-button-padding": "0 14px 0 10px",
    "--start-menu-padding": "0",
    "--start-menu-item-padding": "5px 12px",
    "--title-bar-height": "22px",
    // The two boxes are on the right.
    "--title-bar-padding": "0 4px 0 56px",
    "--title-button-width": "22px",
    "--title-button-height": "16px",
  },
  desktop: {
    background:
      "bg-[conic-gradient(#efe9e7_25%,#575753_0_50%,#efe9e7_0_75%,#575753_0)] bg-size-[4px_4px]",
    text: "text-[11px] text-[#4a4a46] [font-family:'GuusOS_MS_Sans_Serif',Verdana,sans-serif]",
    iconImageSelected: "[filter:invert(0.85)]",
    iconLabel: "bg-[#efe9e7] text-[#4a4a46]",
    iconLabelSelected: "bg-[#4a4a46] text-[#efe9e7]",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar:
      "border-b-2 border-[#575753] bg-[repeating-linear-gradient(180deg,#575753_0_2px,#efe9e7_2px_4px)]",
    titleBarInactive: "border-b-2 border-[#575753] bg-[#efe9e7]",
    titleIcon: "hidden",
    title: "bg-[#efe9e7] px-[8px] leading-[20px] text-[#4a4a46] uppercase",
    titleInactive: "px-[8px] text-[#4a4a46] uppercase",
    content: "bg-[#efe9e7] text-[#4a4a46]",
    ghost: { kind: "outline", className: "border-2 border-[#575753]" },
  },
  controls: {
    button,
    defaultButton: `${button} shadow-[0_0_0_2px_#efe9e7,0_0_0_4px_#575753]`,
    windowButton: titleButton,
    maximizeButton: "hidden",
    closeButton: titleButton,
    windowButtonInactive: "",
    textField: `${box} outline-none focus:border-[#4f44d8]`,
    status: box,
    statusError: "border-2 border-[#4a4a46] bg-[#4a4a46] text-[#efe9e7]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-l-2 [&::-webkit-scrollbar-track]:border-[#575753] [&::-webkit-scrollbar-track]:bg-[conic-gradient(#efe9e7_25%,#575753_0_50%,#efe9e7_0_75%,#575753_0)] [&::-webkit-scrollbar-track]:bg-size-[4px_4px] [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-r-0 [&::-webkit-scrollbar-thumb]:border-[#575753] [&::-webkit-scrollbar-thumb]:bg-[#efe9e7] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/geos/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/geos/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#575753_#efe9e7]`,
  },
  glyphs: {
    ...pixelGlyphs,
    minimize: pixelGlyph(
      "..........",
      "..........",
      "..........",
      "..........",
      "##########",
      "##########",
    ),
    maximize: pixelGlyph("#"),
    close: pixelGlyph("########", "########", "########", "########"),
  },
  themeSwitcher: {
    kind: `${box} hover:border-[#4f44d8] active:bg-[#4a4a46] active:text-[#efe9e7] ${focus}`,
    kindOpen: `border-2 border-[#575753] bg-[#4a4a46] text-[#efe9e7] ${focus}`,
  },
  project: {
    title: "text-[22px]",
    label: "font-bold",
    image: "border-2 border-[#575753] bg-[#efe9e7]",
    pictureBar: box,
    tag: "border border-[#575753] text-[#4a4a46]",
    link: button,
    description: `${box} text-[13px] [font-family:Verdana,Geneva,sans-serif]`,
    duration: "border border-[#575753] text-[#4a4a46]",
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} bg-[#efe9e7] text-[#4a4a46] hover:bg-[#4a4a46] hover:text-[#efe9e7]`,
    tabChosen: `${tab} bg-[#efe9e7] text-[#4a4a46]`,
    page: "border border-[#575753] bg-[#efe9e7] text-[#4a4a46]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "border-b-2 border-[#575753] bg-[#efe9e7] text-[14px] text-[#4a4a46]",
    startButton:
      "border-r-2 border-[#575753] text-[#4a4a46] hover:bg-[#dad3d0] focus-visible:outline-2 focus-visible:outline-[#4f44d8] focus-visible:outline-offset-[-4px]",
    startButtonOpen: "border-r-2 border-[#575753] bg-[#4a4a46] text-[#efe9e7]",
    startLabel: "",
    separator: "hidden",
    windowButton: "border-r-2 border-[#575753] text-[#4a4a46] hover:bg-[#dad3d0]",
    windowButtonActive: "border-r-2 border-[#575753] bg-[#4a4a46] text-[#efe9e7]",
    windowCloseButton: "",
    tray: "border-l-2 border-[#575753] text-[#4a4a46]",
  },
  startMenu: {
    panel: "border-2 border-t-0 border-[#575753] bg-[#efe9e7]",
    bannerSide: "none",
    banner: "",
    list: "",
    item: "border-b border-dotted border-[#575753] text-[13px] text-[#4a4a46] hover:bg-[#4a4a46] hover:text-[#efe9e7] focus-visible:bg-[#4a4a46] focus-visible:text-[#efe9e7] focus-visible:outline-none",
    separator: "h-[2px] bg-[#575753]",
  },
  icons: { files: iconFiles("geos"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/geos.mp3" },
};
