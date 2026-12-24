import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "vitest-browser-react";
import ThemeSwitcher from "@/components/ThemeSwitcher/ThemeSwitcher";
import { messages } from "@/content/en";
import { themeGroups } from "@/features/theme/themeFamilies";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themeNames, type ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

/** The switcher in a box that is much lower than the list, like a window. */
const show = (initialTheme: ThemeName) =>
  render(
    <ThemeProvider initialTheme={initialTheme} hasThemeCookie>
      <div data-testid="box" style={{ width: 340, height: 200, overflow: "auto" }}>
        <ThemeSwitcher />
      </div>
    </ThemeProvider>,
  );

const tiles = (within: ParentNode = document) => [
  ...within.querySelectorAll<HTMLElement>('[data-cy="theme-option"]'),
];
const chosenTiles = () => tiles().filter((tile) => tile.ariaPressed === "true");

afterEach(() => {
  cleanup();
  document.cookie = "theme=; path=/; max-age=0";
});

describe("ThemeSwitcher", () => {
  test("shows every theme with its name and year, in its group", async () => {
    await show("WinXP");
    const groups = [...document.querySelectorAll<HTMLElement>('[data-cy="theme-family"]')];

    expect(groups.map((group) => group.querySelector("h2")?.textContent)).toEqual(
      themeGroups.map(({ family }) => messages.apps.themeSwitcher.families[family]),
    );
    groups.forEach((group, index) => {
      const { names } = themeGroups[index];
      expect(tiles(group).map((tile) => tile.dataset.themeOption)).toEqual(names);
      expect(tiles(group).map((tile) => tile.textContent)).toEqual(
        names.map((name) => `${themes[name].system.name}${themes[name].system.year}`),
      );
    });
    expect(tiles()).toHaveLength(themeNames.length);
  });

  test("marks the theme that is chosen", async () => {
    const screen = await show("WinXP");
    expect(chosenTiles().map((tile) => tile.dataset.themeOption)).toEqual(["WinXP"]);

    await screen.getByRole("button", { name: "BeOS R5" }).click();

    await expect.element(screen.getByText("Current theme: BeOS R5")).toBeInTheDocument();
    expect(chosenTiles().map((tile) => tile.dataset.themeOption)).toEqual(["beOs"]);
  });

  test.each(["Win1", "linuxMint", "chromeOs"] as const)("opens with %s in view", async (name) => {
    const screen = await show(name);
    const box = screen.getByTestId("box").element().getBoundingClientRect();
    const tile = chosenTiles()[0].getBoundingClientRect();

    expect(tile.top).toBeGreaterThanOrEqual(box.top - 1);
    expect(tile.bottom).toBeLessThanOrEqual(box.bottom + 1);
  });
});
