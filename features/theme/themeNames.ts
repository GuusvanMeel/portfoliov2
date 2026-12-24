/** The only list of theme names; the type and validation are derived from it. */
export const themeNames = [
  "Win1",
  "Win31",
  "Win95",
  "Win98",
  "Win2000",
  "WinXP",
  "WinVista",
  "Win7",
  "Win8",
  "Win10",
  "Win11",
  "macSystem1",
  "classicMac",
  "macOSX",
  "macLeopard",
  "macYosemite",
  "macBigSur",
  "ubuntu804",
  "ubuntu2404",
  "fedora",
  "kubuntu",
  "linuxMint",
  "amiga",
  "atariTos",
  "geos",
  "riscOs",
  "irix",
  "nextStep",
  "os2Warp",
  "beOs",
  "solarisCde",
  "chromeOs",
] as const;

export type ThemeName = (typeof themeNames)[number];

export function isThemeName(value: string | null | undefined): value is ThemeName {
  return value != null && (themeNames as readonly string[]).includes(value);
}

export const defaultTheme: ThemeName = "WinXP";

/** The cookie that holds the chosen theme. */
export const themeCookie = "theme";
