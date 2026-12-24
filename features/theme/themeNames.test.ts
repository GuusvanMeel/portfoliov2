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
    expect(themeNames).toEqual(["Win98", "WinXP", "Win7", "classicMac", "macOSX"]);
  });

  test("contains the default theme", () => {
    expect(themeNames).toContain(defaultTheme);
  });
});
