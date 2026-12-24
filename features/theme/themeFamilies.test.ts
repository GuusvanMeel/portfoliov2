import { describe, expect, test } from "vitest";
import { themeGroups } from "@/features/theme/themeFamilies";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import { themeFamilies } from "@/features/theme/types";

describe("themeGroups", () => {
  test("has every family once, each with styles", () => {
    expect(themeFamilies).toEqual(["windows", "macintosh", "linux", "other"]);
    expect(themeGroups.map(({ family }) => family)).toEqual([...themeFamilies]);
    for (const { family, names } of themeGroups) expect(names, family).not.toEqual([]);
  });

  test("has a logo of its own for every family", () => {
    expect(new Set(themeGroups.map(({ logo }) => logo)).size).toBe(themeFamilies.length);
  });

  test("has every style in exactly one group", () => {
    const grouped = themeGroups.flatMap(({ names }) => names);
    expect([...grouped].sort()).toEqual([...themeNames].sort());
  });

  test.each(themeGroups)("goes from old to new in $family", ({ family, names }) => {
    const years = names.map((name) => themes[name].system.year);
    expect(years).toEqual([...years].sort((one, two) => one - two));
    for (const name of names) expect(themes[name].system.family, name).toBe(family);
  });
});

test("every style is a system with its own name, from the time of desktops", () => {
  const systems = themeNames.map((name) => themes[name].system);
  expect(new Set(systems.map(({ name }) => name)).size).toBe(systems.length);
  for (const { name, year } of systems) {
    expect(year, name).toBeGreaterThanOrEqual(1984);
    expect(year, name).toBeLessThanOrEqual(new Date().getFullYear());
  }
});
