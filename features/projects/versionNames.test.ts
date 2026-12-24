import { describe, expect, test } from "vitest";
import { findNameProblems } from "@/features/projects/versionNames";

const thirty = "a".repeat(30);

describe("findNameProblems", () => {
  test("the only version needs no name, but it may not be too long", () => {
    expect(findNameProblems([""])).toEqual([null]);
    expect(findNameProblems(["   "])).toEqual([null]);
    expect(findNameProblems(["v1"])).toEqual([null]);
    expect(findNameProblems([`${thirty}a`])).toEqual(["tooLong"]);
  });

  test("with more versions each needs a name; only spaces is no name", () => {
    expect(findNameProblems(["v2", "", "  "])).toEqual([null, "empty", "empty"]);
  });

  test("accepts 30 characters, without counting the spaces around them", () => {
    expect(findNameProblems([thirty, `  ${"b".repeat(30)}  `, `${thirty}a`])).toEqual([
      null,
      null,
      "tooLong",
    ]);
  });

  test("reports equal names at each of them, whatever the capitals and outer spaces", () => {
    expect(findNameProblems(["v2", "Redesign", "v1", " redesign "])).toEqual([
      null,
      "taken",
      null,
      "taken",
    ]);
  });

  test("spaces inside a name do count", () => {
    expect(findNameProblems(["v 1", "v1"])).toEqual([null, null]);
  });
});
