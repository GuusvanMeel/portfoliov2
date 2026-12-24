import { describe, expect, test } from "vitest";
import { testProject } from "@/features/projects/projectTestHelpers";
import { lastChangeOf } from "@/features/search/lastChange";

const changedAt = (...dates: string[]) => dates.map((updatedAt) => testProject({ updatedAt }));

describe("lastChangeOf", () => {
  test("gives the latest change, wherever it is", () => {
    const projects = changedAt(
      "2026-01-01T00:00:00Z",
      "2026-03-01T12:00:00Z",
      "2026-02-01T00:00:00Z",
    );

    expect(lastChangeOf(projects)).toEqual(new Date("2026-03-01T12:00:00Z"));
  });

  test("compares moments, not texts, when the time zones differ", () => {
    const projects = changedAt("2026-03-01T12:00:00+05:00", "2026-03-01T09:00:00.5+00:00");

    expect(lastChangeOf(projects)).toEqual(new Date("2026-03-01T09:00:00.500Z"));
  });

  test("skips empty and wrong dates", () => {
    const missing = testProject({ updatedAt: null as unknown as string });

    expect(lastChangeOf([missing, ...changedAt("", "soon", "2026-02-01T00:00:00Z")])).toEqual(
      new Date("2026-02-01T00:00:00Z"),
    );
  });

  test("gives nothing without a valid date", () => {
    expect(lastChangeOf([])).toBeUndefined();
    expect(lastChangeOf(changedAt("", "soon"))).toBeUndefined();
  });
});
