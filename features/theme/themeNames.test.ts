import { describe, expect, test } from "vitest";
import { defaultTheme, isThemeName, themeNames } from "@/features/theme/themeNames";

describe("isThemeName", () => {
  test.each(["Win98", "classicMac", "WinXP", "Win7", "macOSX"])("accepts %s", (name) => {
    expect(isThemeName(name)).toBe(true);
  });

  test.each([null, undefined, "", "winxp", "Vista", "debug"])("rejects %s", (value) => {
    expect(isThemeName(value)).toBe(false);
  });
});

describe("themeNames", () => {
  test("are the finished themes", () => {
    expect(themeNames).toEqual([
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
    ]);
  });

  test("contains the default theme", () => {
    expect(themeNames).toContain(defaultTheme);
  });
});
