import { describe, expect, test } from "vitest";
import {
  checkProjectInput,
  cleanPictures,
  findPictureProblems,
} from "@/features/projects/projectInput";
import { testVersion } from "@/features/projects/projectTestHelpers";
import type { ProjectInputData } from "@/features/projects/types";

const good = { url: "https://res.cloudinary.com/demo/image/upload/a.png", description: "A" };
const picture = (url: string) => ({ url, description: "" });

const version = testVersion({ name: "v2", pictures: [good] });
const older = testVersion({ name: "v1" });
const input: ProjectInputData = { title: "Title", isVisible: true, versions: [version] };

/** Input as a caller could send it past the form, with a change in one of its versions. */
const check = (change: Record<string, unknown>, place: "newest" | "older" = "newest") => {
  const versions =
    place === "newest" ? [{ ...version, ...change }, older] : [version, { ...older, ...change }];
  return checkProjectInput({ ...input, versions } as unknown as ProjectInputData);
};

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
    const messy = {
      name: "  v2 ",
      pictures: [{ url: ` ${good.url} `, description: " A " }],
    };
    expect(check(messy)).toEqual({ ...input, versions: [version, older] });
  });

  test("keeps no fields it does not know", () => {
    const wrong = {
      ...input,
      id: 3,
      versions: [{ ...version, key: 1, pictures: [{ ...good, key: 1 }] }],
    };
    expect(checkProjectInput(wrong)).toEqual(input);
  });

  test("accepts one version without a name, and an empty version next to others", () => {
    const unnamed = { ...input, versions: [testVersion()] };
    expect(checkProjectInput(unnamed)).toEqual(unnamed);

    const empty = testVersion({ name: "v3", description: "", tags: [], duration: "" });
    const withEmpty = { ...input, versions: [empty, version] };
    expect(checkProjectInput(withEmpty)).toEqual(withEmpty);
  });

  test("accepts a version without pictures and the same picture twice", () => {
    expect(check({ pictures: [] }).versions[0].pictures).toEqual([]);
    expect(check({ pictures: [good, good] }).versions[0].pictures).toEqual([good, good]);
  });

  test.each([undefined, null, [], "v1", { 0: version, length: 1 }])(
    "refuses versions that are not a list with something in it: %j",
    (versions) => {
      const wrong = { ...input, versions } as unknown as ProjectInputData;
      expect(() => checkProjectInput(wrong)).toThrow(/at least one version/i);
    },
  );

  test.each([null, "v1", 3])("refuses a version that is not an object: %j", (wrong) => {
    const versions = [version, wrong] as unknown as ProjectInputData["versions"];
    expect(() => checkProjectInput({ ...input, versions })).toThrow("Version 2: not a version");
  });

  test.each([
    [{ title: null }, /title/i],
    [{ isVisible: "yes" }, /visibility/i],
  ])("refuses wrong shared fields: %j", (change, message) => {
    const wrong = { ...input, ...change } as unknown as ProjectInputData;
    expect(() => checkProjectInput(wrong)).toThrow(message);
  });

  describe.each([
    ["newest", 1],
    ["older", 2],
  ] as const)("in the %s version", (place, position) => {
    test.each(["name", "description", "duration", "githubLink"])("refuses a wrong %s", (field) => {
      for (const wrong of [null, undefined, 1, ["a"]]) {
        expect(() => check({ [field]: wrong }, place)).toThrow(`Version ${position}: a text`);
      }
    });

    test.each([null, "a, b", [1], ["a", null]])("refuses the tags %j", (tags) => {
      expect(() => check({ tags }, place)).toThrow(`Version ${position}: tags`);
    });

    test.each(["landscape", "block", "mobile"])("accepts the layout %s", (layout) => {
      expect(check({ layout }, place).versions[position - 1].layout).toBe(layout);
    });

    test.each(["poster", "", "Landscape", null, undefined, ["block"]])(
      "refuses the layout %j",
      (layout) => {
        expect(() => check({ layout }, place)).toThrow(`Version ${position}: unknown layout`);
      },
    );

    test.each([null, undefined, good.url, { 0: good, length: 1 }])(
      "refuses pictures that are not a list: %j",
      (pictures) => {
        expect(() => check({ pictures }, place)).toThrow(`Version ${position}: pictures`);
      },
    );

    test.each([null, good.url, {}, { url: good.url }, { url: 1, description: "" }, [good.url, ""]])(
      "refuses a picture that is not an object with texts: %j",
      (wrong) => {
        expect(() => check({ pictures: [good, wrong] }, place)).toThrow(/picture 2/i);
      },
    );

    test.each([
      ["empty", "  "],
      ["invalid", "http://res.cloudinary.com/a.png"],
      ["notAllowed", "https://example.com/a.png"],
    ])("refuses an address that is %s", (problem, url) => {
      expect(() => check({ pictures: [good, picture(url)] }, place)).toThrow(
        `Version ${position}, picture 2: ${problem}`,
      );
    });

    test.each([
      ["empty", "  "],
      ["tooLong", "a".repeat(31)],
      ["taken", place === "newest" ? " V1 " : "V2"],
    ])("refuses a name that is %s", (problem, name) => {
      expect(() => check({ name }, place)).toThrow(new RegExp(`name ${problem}`));
    });
  });
});
