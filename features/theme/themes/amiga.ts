import { pixelGlyph } from "@/features/theme/pixelGlyph";
import {
  arrowScrollbar,
  iconFiles,
  pixelGlyphs,
  usualMetrics,
} from "@/features/theme/themes/shared";
import type { ThemeDefinition } from "@/features/theme/types";

// Reference sheet: docs/style-core.md, "Amiga Workbench 1.0". Only its four colours: blue, white,
// orange and a blue that is nearly black.

const focus =
  "focus-visible:outline-2 focus-visible:outline-[#f08000] focus-visible:outline-offset-2";
const plainButton = `border-2 border-[#f0f0f0] bg-[#0050a0] text-[#f0f0f0] enabled:hover:border-[#f08000] enabled:active:bg-[#f08000] enabled:active:text-[#000020] disabled:text-[#f0f0f0]`;
const button = `${plainButton} ${focus}`;
const gadget =
  "border-[#0050a0] bg-[#f0f0f0] text-[#000020] hover:text-[#0050a0] active:bg-[#f08000] focus-visible:outline-2 focus-visible:outline-[#f08000] focus-visible:outline-offset-[-2px]";
const box = "border-2 border-[#f0f0f0] bg-[#0050a0] text-[#f0f0f0]";
const paper = "border-2 border-[#000020] bg-[#f0f0f0] text-[#000020]";
const frame = "bg-[#0050a0] shadow-[inset_0_0_0_2px_#f0f0f0,0_0_0_1px_#0050a0]";

const lowTab = "border-t-2 border-b border-transparent bg-clip-padding";
const tab =
  "bg-[#0050a0] text-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-[#f08000] focus-visible:outline-offset-[-4px]";

export const amiga: ThemeDefinition = {
  system: { name: "Amiga Workbench 1.0", family: "other", year: 1985 },
  metrics: {
    ...usualMetrics,
    "--taskbar-height": "36px",
    "--taskbar-padding": "0",
    "--start-button-height": "36px",
    "--start-menu-padding": "2px",
    "--window-padding": "2px",
    "--title-bar-height": "20px",
    "--title-bar-padding": "0",
    "--title-bar-gap": "0",
    "--title-margin": "0 auto 0 0",
    "--title-button-width": "26px",
    "--title-button-height": "20px",
  },
  desktop: {
    background: "bg-[#0050a0]",
    text: "text-[13px] font-bold text-[#f0f0f0] [font-family:Topaz,'Topaz_a600a1200a400','Lucida_Console','DejaVu_Sans_Mono',Consolas,monospace]",
    iconImageSelected: "[filter:invert(1)_hue-rotate(180deg)]",
    iconLabel: "bg-[#0050a0] text-[#f0f0f0]",
    iconLabelSelected: "bg-[#f08000] text-[#000020]",
  },
  window: {
    frame,
    frameInactive: frame,
    titleBar: "bg-[repeating-linear-gradient(180deg,#0050a0_0_2px,#f0f0f0_2px_4px)]",
    titleBarInactive: "border-b-2 border-[#f0f0f0] bg-[#0050a0]",
    titleIcon: "hidden",
    title: "bg-[#0050a0] px-[6px] leading-[20px] text-[#f0f0f0]",
    // The original draws the title through a grid of dots.
    titleInactive: "px-[6px] text-[#b8d0e8]",
    content: "bg-[#0050a0] text-[#f0f0f0]",
    ghost: { kind: "outline", className: "border-2 border-[#f08000]" },
  },
  controls: {
    button,
    // The edge is orange, so the focus is white around it.
    defaultButton: `${plainButton} shadow-[0_0_0_1px_#0050a0,0_0_0_3px_#f08000] focus-visible:outline-2 focus-visible:outline-[#f0f0f0] focus-visible:outline-offset-4`,
    windowButton: `${gadget} border-l-2`,
    maximizeButton: "hidden",
    closeButton: `${gadget} order-first border-r-2`,
    windowButtonInactive: "opacity-60 hover:opacity-100 focus-visible:opacity-100",
    textField: `${paper} outline-none focus:border-[#f08000]`,
    status: paper,
    statusError: "border-2 border-[#000020] bg-[#f08000] text-[#000020]",
    scrollbar: `${arrowScrollbar} [&::-webkit-scrollbar-track]:border-2 [&::-webkit-scrollbar-track]:border-[#f0f0f0] [&::-webkit-scrollbar-track]:bg-[#0050a0] [&::-webkit-scrollbar-thumb]:border-3 [&::-webkit-scrollbar-thumb]:border-[#0050a0] [&::-webkit-scrollbar-thumb]:bg-[#f0f0f0] [&::-webkit-scrollbar-button:single-button:vertical:decrement]:bg-[url('/scrollbars/amiga/up.svg')] [&::-webkit-scrollbar-button:single-button:vertical:increment]:bg-[url('/scrollbars/amiga/down.svg')] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:#f0f0f0_#0050a0]`,
  },
  glyphs: {
    ...pixelGlyphs,
    // The depth gadget, which put a window behind the others.
    minimize: pixelGlyph(
      "##########....",
      "##########....",
      "##########....",
      "##########....",
      "####..........",
      "####.########.",
      "####.#......#.",
      "####.#......#.",
      ".....#......#.",
      ".....########.",
    ),
    maximize: pixelGlyph("#"),
    close: pixelGlyph(
      "############",
      "############",
      "##........##",
      "##...##...##",
      "##...##...##",
      "##........##",
      "############",
      "############",
    ),
  },
  themeSwitcher: {
    kind: `${box} hover:border-[#f08000] active:bg-[#f08000] active:text-[#000020] ${focus}`,
    kindOpen: `border-2 border-[#f0f0f0] bg-[#f08000] text-[#000020] shadow-[inset_0_0_0_2px_#f0f0f0] ${focus}`,
  },
  project: {
    title: "text-[18px]",
    label: "",
    image: "border-2 border-[#f0f0f0] bg-[#000020]",
    pictureBar: paper,
    tag: "bg-[#f08000] text-[11px] text-[#000020]",
    link: button,
    description: `${paper} font-normal`,
    duration: box,
  },
  versions: {
    row: "",
    tab: `${tab} ${lowTab} shadow-[inset_0_1px_#f0f0f0,inset_1px_0_#f0f0f0,inset_-1px_0_#f0f0f0] hover:shadow-[inset_0_2px_#f08000,inset_2px_0_#f08000,inset_-2px_0_#f08000]`,
    tabChosen: `${tab} shadow-[inset_0_1px_#f0f0f0,inset_1px_0_#f0f0f0,inset_-1px_0_#f0f0f0]`,
    page: "border border-[#f0f0f0] bg-[#0050a0] text-[#f0f0f0]",
    arrow: `${button} disabled:opacity-60`,
  },
  taskbar: {
    edge: "top",
    bar: "bg-[#f0f0f0] text-[14px] text-[#0050a0]",
    startButton:
      "text-[#0050a0] hover:bg-[#0050a0] hover:text-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-[#f08000] focus-visible:outline-offset-[-3px]",
    startButtonOpen: "bg-[#000020] text-[#f08000]",
    startLabel: "",
    separator: "hidden",
    windowButton: "text-[#0050a0] hover:bg-[#0050a0] hover:text-[#f0f0f0]",
    windowButtonActive: "bg-[#0050a0] text-[#f0f0f0]",
    windowCloseButton: "hover:text-[#f08000]",
    tray: "text-[#0050a0]",
  },
  startMenu: {
    panel: "bg-[#f0f0f0] shadow-[inset_0_0_0_1px_#0050a0]",
    bannerSide: "none",
    banner: "",
    list: "",
    // A chosen item gets the opposite colours: white and blue become dark blue and orange.
    item: "text-[#0050a0] hover:bg-[#000020] hover:text-[#f08000] focus-visible:bg-[#000020] focus-visible:text-[#f08000] focus-visible:outline-none",
    separator: "my-[2px] h-[2px] bg-[#0050a0]",
  },
  icons: { files: iconFiles("amiga"), className: "[image-rendering:pixelated]" },
  sounds: { error: "/sounds/amiga.mp3" },
};
