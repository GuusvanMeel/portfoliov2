import { describe, expect, test } from "vitest";
import { messages } from "@/content/en";
import { pickMessages } from "@/features/errors/pickMessages";
import { themeFamilies } from "@/features/theme/types";

const { general, own } = messages.errors;
const allOwn = themeFamilies.flatMap((family) => [...own[family]]);
const rounds = Array.from({ length: 200 });

describe("messages", () => {
  test("are enough and all different", () => {
    const texts = [...general, ...allOwn].map(({ title, body }) => `${title}: ${body}`);

    expect(general.length).toBeGreaterThanOrEqual(20);
    expect(themeFamilies.map((family) => own[family].length)).toEqual([6, 6, 6, 0]);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe.each(themeFamilies)("a series for %s", (family) => {
  const series = rounds.map(() => pickMessages(general, own[family], 10));

  test("has ten different messages", () => {
    for (const picked of series) expect(new Set(picked).size).toBe(10);
  });

  test("has at least two of its own kind, when there are any, and none of another", () => {
    const mine: readonly object[] = own[family];
    const least = Math.min(2, mine.length);

    for (const picked of series) {
      expect(picked.filter((one) => mine.includes(one)).length).toBeGreaterThanOrEqual(least);
      expect(picked.every((one) => [...general, ...mine].includes(one))).toBe(true);
    }
  });

  test("uses every message sometimes, and not always in the same place", () => {
    const seen = new Set(series.flat());
    const firsts = new Set(series.map(([first]) => first));

    expect(seen.size).toBe(general.length + own[family].length);
    expect(firsts.size).toBeGreaterThan(5);
  });
});
