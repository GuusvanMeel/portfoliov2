import { describe, expect, test } from "vitest";
import {
  checkProjectInput,
  cleanPictures,
  findPictureProblems,
} from "@/features/projects/projectInput";
import type { ProjectInputData } from "@/features/projects/types";

const good = { url: "https://res.cloudinary.com/demo/image/upload/a.png", description: "A" };
const picture = (url: string) => ({ url, description: "" });

const input: ProjectInputData = {
  title: "Title",
  description: "Description",
  tags: ["tag"],
  isVisible: true,
  duration: "1 week",
  layout: "block",
  pictures: [good],
  githubLink: "",
};

/** Input as a caller could send it past the form. */
const check = (change: Record<string, unknown>) =>
  checkProjectInput({ ...input, ...change } as unknown as ProjectInputData);

describe("cleanPictures", () => {
  test("removes the spaces around addresses and descriptions, not inside them", () => {
    expect(cleanPictures([{ url: `  ${good.url}\n`, description: "  The start menu  " }])).toEqual([
      { url: good.url, description: "The start menu" },
    ]);
  });
});

describe("findPictureProblems", () => {
  test("gives every picture its own problem, in order", () => {
    expect(
      findPictureProblems([
        picture(""),
        good,
        picture("http://res.cloudinary.com/a.png"),
        picture("https://example.com/a.png"),
      ]),
    ).toEqual(["empty", null, "invalid", "notAllowed"]);
  });

  test("accepts the same address twice", () => {
    expect(findPictureProblems([good, good])).toEqual([null, null]);
  });

  test("has nothing to say about an empty list", () => {
    expect(findPictureProblems([])).toEqual([]);
  });
});

describe("checkProjectInput", () => {
  test("returns good input cleaned, with the other fields unchanged", () => {
    expect(check({ pictures: [{ url: ` ${good.url} `, description: " A " }] })).toEqual(input);
  });

  test("keeps only the address and the description of a picture", () => {
    const result = check({ pictures: [{ ...good, key: "1", isAdmin: true }] });
    expect(result.pictures).toEqual([good]);
  });

  test("accepts a project without pictures and the same picture twice", () => {
    expect(check({ pictures: [] }).pictures).toEqual([]);
    expect(check({ pictures: [good, good] }).pictures).toEqual([good, good]);
  });

  test.each(["landscape", "block", "mobile"])("accepts the layout %s", (layout) => {
    expect(check({ layout }).layout).toBe(layout);
  });

  test.each(["poster", "", "Landscape", null, undefined, ["block"]])(
    "refuses the layout %j",
    (layout) => {
      expect(() => check({ layout })).toThrow(/layout/i);
    },
  );

  test.each([null, undefined, good.url, { 0: good, length: 1 }])(
    "refuses pictures that are not a list: %j",
    (pictures) => {
      expect(() => check({ pictures })).toThrow(/pictures/i);
    },
  );

  test.each([null, good.url, {}, { url: good.url }, { url: 1, description: "" }, [good.url, ""]])(
    "refuses a picture that is not an object with texts: %j",
    (wrong) => {
      expect(() => check({ pictures: [good, wrong] })).toThrow(/picture 2/i);
    },
  );

  test.each([
    ["empty", "  "],
    ["invalid", "http://res.cloudinary.com/a.png"],
    ["notAllowed", "https://example.com/a.png"],
  ])("refuses an address that is %s", (problem, url) => {
    expect(() => check({ pictures: [good, picture(url)] })).toThrow(`Picture 2: ${problem}`);
  });
});
