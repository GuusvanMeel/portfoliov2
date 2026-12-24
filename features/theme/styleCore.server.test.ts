import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const root = process.cwd();
const styleCore = readFileSync(path.join(root, "docs/style-core.md"), "utf8");

/** The first cell of every table row that names a part, such as `window.frame`. */
const documentedParts = [...styleCore.matchAll(/^\| `([a-zA-Z]+\.[^`]+)`/gm)].map((row) => row[1]);

/** Groups are written out; a glyph and the ghost are one part each. */
function partsOf(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([name, part]) => {
    const isGroup =
      typeof part === "object" && part !== null && !("path" in part) && !("kind" in part);
    return isGroup ? partsOf(part, `${prefix}${name}.`) : [`${prefix}${name}`];
  });
}

function textsOf(value: object): string[] {
  return Object.values(value).flatMap((part) =>
    typeof part === "string" ? [part] : typeof part === "object" ? textsOf(part as object) : [],
  );
}

describe("docs/style-core.md", () => {
  test("names every part once", () => {
    expect(documentedParts.length).toBeGreaterThan(0);
    expect(new Set(documentedParts).size).toBe(documentedParts.length);
  });

  test.each(themeNames)("lists exactly the parts of %s", (theme) => {
    expect([...documentedParts].sort()).toEqual(partsOf(themes[theme]).sort());
  });

  test("has one reference sheet for every style", () => {
    const [, sheets] = styleCore.split("## Reference sheets");
    const names = [...sheets.matchAll(/^### (.+)$/gm)].map((heading) => heading[1]);
    expect(names.sort()).toEqual(themeNames.map((theme) => themes[theme].system.name).sort());
  });
});

describe.each(themeNames)("files of %s", (theme) => {
  const files = textsOf(themes[theme]).flatMap((text) => [
    ...[...text.matchAll(/url\('(\/[^']+)'\)/g)].map((match) => match[1]),
    ...(text.startsWith("/") ? [text] : []),
  ]);

  test("exist", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => !existsSync(path.join(root, "public", file)))).toEqual([]);
  });
});
