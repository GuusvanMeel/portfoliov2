import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const pngSignature = "89504e470d0a1a0a";

describe.each(themeNames)("icons of %s", (theme) => {
  const { files, className } = themes[theme].icons;
  const icons = Object.entries(files).map(([name, src]) => ({
    name,
    content: readFileSync(path.join(process.cwd(), "public", src)),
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

  test("has five different pictures", () => {
    expect(new Set(icons.map((icon) => icon.content.toString("base64"))).size).toBe(5);
  });
});
