import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { gameIcon } from "@/features/games/games";
import { gameIds } from "@/features/games/types";
import { themeGroups } from "@/features/theme/themeFamilies";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const pngSignature = "89504e470d0a1a0a";

const readPublic = (src: string) => readFileSync(path.join(process.cwd(), "public", src));

describe("logos of the kinds of systems", () => {
  const logos = themeGroups.map(({ family, logo }) => ({ family, content: readPublic(logo) }));

  test.each(logos)("$family is a small PNG of 96 x 96", ({ content }) => {
    expect(content.subarray(0, 8).toString("hex")).toBe(pngSignature);
    expect([content.readUInt32BE(16), content.readUInt32BE(20)]).toEqual([96, 96]);
    expect(content.length).toBeLessThanOrEqual(30 * 1024);
  });

  test("are all different", () => {
    expect(new Set(logos.map(({ content }) => content.toString("base64"))).size).toBe(logos.length);
  });
});

test.each(["/icons/doNotPress.png", ...gameIds.map(gameIcon)])(
  "%s is a small PNG of 96 x 96",
  (src) => {
    const content = readPublic(src);

    expect(content.subarray(0, 8).toString("hex")).toBe(pngSignature);
    expect([content.readUInt32BE(16), content.readUInt32BE(20)]).toEqual([96, 96]);
    expect(content.length).toBeLessThanOrEqual(30 * 1024);
  },
);

describe.each(themeNames)("icons of %s", (theme) => {
  const { files, className } = themes[theme].icons;
  const icons = Object.entries(files).map(([name, src]) => ({
    name,
    content: readPublic(src),
  }));

  test.each(icons)("$name is a small PNG that is large enough", ({ content }) => {
    const width = content.readUInt32BE(16);
    const height = content.readUInt32BE(20);

    expect(content.subarray(0, 8).toString("hex")).toBe(pngSignature);
    expect(content.length).toBeLessThanOrEqual(30 * 1024);
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(32);
    // Sharp pixels only work when the picture is not scaled.
    if (className.includes("pixelated")) expect([width, height]).toEqual([32, 32]);
  });

  test("has seven different pictures", () => {
    expect(new Set(icons.map((icon) => icon.content.toString("base64"))).size).toBe(7);
  });
});
