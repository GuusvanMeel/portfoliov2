import { useState, type CSSProperties } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import VersionTabs from "@/components/VersionTabs/VersionTabs";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themes } from "@/features/theme/themes";
import type { ThemeName } from "@/features/theme/themeNames";

const onChoose = vi.fn<(index: number) => void>();
const onKeyAround = vi.fn<(key: string) => void>();

const few = ["v3", "2024 redesign", "v1"];
const many = Array.from({ length: 10 }, (_, index) => `Version ${index} with a longish name`);

type HarnessProps = Readonly<{ names: string[]; theme: ThemeName; width: number; start: number }>;

function Harness({ names, theme, width, start }: HarnessProps) {
  const [chosen, setChosen] = useState(start);

  return (
    <div
      data-testid="place"
      style={
        {
          width,
          height: 200,
          font: "12px/1.5 Tahoma, sans-serif",
          ...themes[theme].metrics,
        } as CSSProperties
      }
      onKeyDown={({ key }) => onKeyAround(key)}
    >
      <button type="button">before</button>
      <VersionTabs
        label="Versions of Portfolio"
        names={names}
        chosen={chosen}
        onChoose={(index) => {
          onChoose(index);
          setChosen(index);
        }}
      >
        <button type="button">inside</button>
      </VersionTabs>
    </div>
  );
}

const show = ({
  names = few,
  theme = "Win98",
  width = 760,
  start = 0,
}: Partial<HarnessProps> = {}) =>
  render(
    <ThemeProvider initialTheme={theme} hasThemeCookie>
      <Harness {...{ names, theme, width, start }} />
    </ThemeProvider>,
  );

const tab = (name: string) => page.getByRole("tab", { name, exact: true });
const button = (name: string) => page.getByRole("button", { name });
const find = (name: string) => document.querySelector<HTMLButtonElement>(`[data-cy="${name}"]`)!;
const row = () => page.getByRole("tablist").element().parentElement!;

/** Whether a tab is completely inside the part of the row that is visible. */
function isInView(name: string) {
  const visible = row().getBoundingClientRect();
  const { left, right } = tab(name).element().getBoundingClientRect();
  return left >= visible.left - 1 && right <= visible.right + 1;
}

/** As another style or a font that loads late does. */
function widenNames() {
  for (const item of page.getByRole("tab").elements()) {
    (item as HTMLElement).style.letterSpacing = "1px";
  }
}

const chosenTabs = () =>
  page
    .getByRole("tab", { selected: true })
    .elements()
    .map(({ textContent }) => textContent);

beforeEach(() => page.viewport(1000, 700));

afterEach(() => {
  cleanup();
  onChoose.mockReset();
  onKeyAround.mockReset();
});

describe("VersionTabs", () => {
  test("is a named row of tabs with one page", async () => {
    await show();

    await expect
      .element(page.getByRole("tablist", { name: "Versions of Portfolio" }))
      .toBeVisible();
    expect(chosenTabs()).toEqual(["v3"]);
    await expect.element(page.getByRole("tabpanel", { name: "v3" })).toBeVisible();

    await tab("v1").click();
    expect(chosenTabs()).toEqual(["v1"]);
    await expect.element(page.getByRole("tabpanel", { name: "v1" })).toBeVisible();
  });

  test.each([
    ["a click", () => tab("2024 redesign").click()],
    ["Enter", () => userEvent.keyboard("{Tab}{ArrowRight}{Enter}")],
    ["Space", () => userEvent.keyboard("{Tab}{ArrowRight}[Space]")],
  ])("chooses once with %s and keeps the focus", async (_name, choose) => {
    await show();
    await button("before").click();

    await choose();

    expect(onChoose.mock.calls).toEqual([[1]]);
    await expect.element(tab("2024 redesign")).toHaveFocus();
  });

  test("the arrow keys move along the row, stop at the ends and choose nothing", async () => {
    await show();
    await button("before").click();
    await userEvent.keyboard("{Tab}");
    await expect.element(tab("v3")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(tab("v3")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect.element(tab("v1")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(tab("v1")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(tab("2024 redesign")).toHaveFocus();

    expect(onChoose).not.toHaveBeenCalled();
    expect(chosenTabs()).toEqual(["v3"]);
  });

  test("is one stop for Tab, which enters at the chosen version", async () => {
    await show({ start: 1 });
    await button("before").click();

    await userEvent.keyboard("{Tab}");
    await expect.element(tab("2024 redesign")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{Tab}");
    await expect.element(button("inside")).toHaveFocus();

    // Moving along the row without choosing is forgotten.
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await expect.element(tab("2024 redesign")).toHaveFocus();
  });
});

describe("a row that is too narrow", () => {
  test("has no arrows when all names fit", async () => {
    await show();

    expect(find("version-back")).toBeNull();
    expect(find("version-forward")).toBeNull();
  });

  test("keeps every name complete and on one line", async () => {
    await show({ names: many });

    const heights = page
      .getByRole("tab")
      .elements()
      .map((element) => {
        expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
        return element.getBoundingClientRect().height;
      });
    expect(new Set(heights).size).toBe(1);
    expect(heights[0]).toBeLessThanOrEqual(27);
    expect(page.getByTestId("place").element().scrollWidth).toBe(760);
  });

  test("shows more versions with the arrows, and chooses nothing", async () => {
    await show({ names: many });
    await expect.poll(() => find("version-forward")).not.toBeNull();
    expect(find("version-back").disabled).toBe(true);
    expect(isInView(many[9])).toBe(false);

    // Every press brings the next name into view.
    for (let press = 0; press < 10 && !find("version-forward").disabled; press++) {
      const before = row().scrollLeft;
      find("version-forward").click();
      await expect.poll(() => row().scrollLeft).toBeGreaterThan(before);
      await new Promise(requestAnimationFrame);
    }
    expect(isInView(many[9])).toBe(true);
    expect(find("version-forward").disabled).toBe(true);
    expect(find("version-back").disabled).toBe(false);

    for (let press = 0; press < 10 && !find("version-back").disabled; press++) {
      const before = row().scrollLeft;
      find("version-back").click();
      await expect.poll(() => row().scrollLeft).toBeLessThan(before);
      await new Promise(requestAnimationFrame);
    }
    expect(isInView(many[0])).toBe(true);
    expect(onChoose).not.toHaveBeenCalled();
    expect(chosenTabs()).toEqual([many[0]]);
  });

  test("the arrows are only for the mouse and touch", async () => {
    await show({ names: many });
    await expect.poll(() => find("version-forward")).not.toBeNull();

    expect(button("before").elements()).toHaveLength(1);
    expect(page.getByRole("button").elements()).toHaveLength(2); // before and inside
    expect(find("version-forward").tabIndex).toBe(-1);

    await tab(many[0]).click();
    await userEvent.click(find("version-forward"));
    await expect.element(tab(many[0])).toHaveFocus();
  });

  test("brings the tab with the focus into view", async () => {
    await show({ names: many });
    await tab(many[0]).click();

    await userEvent.keyboard("{ArrowRight>9/}");

    await expect.element(tab(many[9])).toHaveFocus();
    expect(isInView(many[9])).toBe(true);
  });

  test.each(["Win98", "macOSX"] as const)(
    "opens with the chosen version in view, and keeps the first one reachable in %s",
    async (theme) => {
      await show({ names: many, start: 9, theme });
      await expect.poll(() => isInView(many[9])).toBe(true);

      row().scrollLeft = 0;
      expect(isInView(many[0])).toBe(true);
    },
  );

  test("follows a change of size", async () => {
    await show({ names: many, start: 9, width: 4000 });
    expect(find("version-forward")).toBeNull();

    (page.getByTestId("place").element() as HTMLElement).style.width = "500px";

    await expect.poll(() => find("version-forward")).not.toBeNull();
    await expect.poll(() => isInView(many[9])).toBe(true);
  });

  test("stays where the visitor scrolled to when a font loads late", async () => {
    await show({ names: many });
    await expect.poll(() => find("version-forward")).not.toBeNull();
    find("version-forward").click();
    find("version-forward").click();
    await expect.poll(() => isInView(many[0])).toBe(false);
    await new Promise(requestAnimationFrame);
    const before = row().scrollLeft;
    const width = row().scrollWidth;

    widenNames();

    await expect.poll(() => row().scrollWidth).not.toBe(width);
    // Two frames: one for the new sizes, one for what the row does with them.
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    expect(row().scrollLeft).toBe(before);
  });

  test("keeps a version in view that was chosen after scrolling to it", async () => {
    await show({ names: many });
    await expect.poll(() => find("version-forward")).not.toBeNull();
    while (!isInView(many[9])) {
      find("version-forward").click();
      await new Promise(requestAnimationFrame);
    }
    await tab(many[9]).click();

    widenNames();

    expect(isInView(many[9])).toBe(false);
    await expect.poll(() => isInView(many[9])).toBe(true);
  });
});
