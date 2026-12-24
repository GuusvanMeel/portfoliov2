import { afterEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import ThemeSwitcher from "@/components/ThemeSwitcher/ThemeSwitcher";
import { themeGroups } from "@/features/theme/themeFamilies";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themeNames, type ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import type { ThemeFamily } from "@/features/theme/types";

const kindNames = { windows: "Windows", macintosh: "Mac", linux: "Linux", other: "Various" };
const kinds = Object.entries(kindNames) as [ThemeFamily, string][];

/** The switcher in a window layer, in a box that cuts off its content like a window. */
async function show(initialTheme: ThemeName = "WinXP", layerHeight = 600) {
  const screen = await render(
    <ThemeProvider initialTheme={initialTheme} hasThemeCookie>
      <div
        data-window-layer=""
        style={{ position: "fixed", top: 0, left: 0, width: 800, height: layerHeight }}
      >
        <button type="button">Before</button>
        <div data-testid="window" style={{ width: 324, overflow: "auto" }}>
          <ThemeSwitcher />
        </div>
        <button type="button">After</button>
      </div>
    </ThemeProvider>,
  );
  const kind = (name: string) => screen.getByRole("button", { name, exact: true });
  return { screen, kind };
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const menus = () => all('[data-cy="theme-menu"]');
const lines = () => all('[data-cy="theme-option"]');
const marks = () => all('[data-glyph="check"]');
const line = (name: ThemeName) =>
  document.querySelector<HTMLElement>(`[data-theme-option="${name}"]`)!;
const focused = () => document.activeElement as HTMLElement;
const stylesOf = (family: ThemeFamily) =>
  themeGroups.find((group) => group.family === family)!.names;

const placeOf = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  return { x, y, width, height };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.cookie = "theme=; path=/; max-age=0";
});

describe("the four buttons", () => {
  test("are all there is at the start, below the name of the present style", async () => {
    const { screen } = await show("Win98");

    await expect.element(screen.getByText("Current theme: Windows 98")).toBeVisible();
    const buttons = all('[data-cy="theme-kind"]');
    expect(buttons.map((button) => button.textContent)).toEqual(Object.values(kindNames));
    expect(buttons.map((button) => button.dataset.kind)).toEqual(Object.keys(kindNames));
    for (const button of buttons) expect(button.ariaExpanded).toBe("false");

    // No style and no logo of a style, so the browser cannot ask for one.
    const logos = all("img").map((image) => image.getAttribute("src"));
    expect(logos).toEqual(themeGroups.map(({ logo }) => logo));
    expect(lines()).toEqual([]);
    expect(all("h1, h2, h3")).toEqual([]);
  });

  test("have the same size, with the logo above the name", async () => {
    await show();
    const buttons = all('[data-cy="theme-kind"]');
    expect(new Set(buttons.map((button) => Math.round(button.offsetWidth))).size).toBe(1);

    for (const button of buttons) {
      const words = document.createRange();
      words.selectNodeContents(button.lastChild!);
      const logo = button.querySelector("img")!.getBoundingClientRect();
      expect([logo.width, logo.height]).toEqual([36, 36]);
      expect(logo.bottom).toBeLessThanOrEqual(words.getBoundingClientRect().top);
    }
  });
});

describe("the menu of a kind", () => {
  test.each(kinds)("%s shows its styles from old to new", async (family, name) => {
    const { kind } = await show();
    await kind(name).click();

    expect(lines().map((option) => option.dataset.themeOption)).toEqual(stylesOf(family));
    expect(lines().map((option) => option.textContent)).toEqual(
      stylesOf(family).map((style) => `${themes[style].system.name}${themes[style].system.year}`),
    );
    expect(all('[data-cy="theme-logo"]').map((logo) => logo.getAttribute("src"))).toEqual(
      stylesOf(family).map((style) => themes[style].icons.files["start-button"]),
    );
    await expect.element(kind(name)).toHaveAttribute("aria-expanded", "true");
  });

  test("lies over the box that cuts off its content, at its button", async () => {
    const { screen, kind } = await show();
    await kind("Mac").click();

    const menu = menus()[0].getBoundingClientRect();
    const button = kind("Mac").element().getBoundingClientRect();
    const box = screen.getByTestId("window").element().getBoundingClientRect();
    expect([menu.left, menu.top]).toEqual([button.left, button.bottom]);
    expect(menu.bottom).toBeGreaterThan(box.bottom);

    const last = lines().at(-1)!.getBoundingClientRect();
    const pressed = document.elementFromPoint(last.x + 30, last.y + last.height / 2);
    expect(pressed?.closest("[data-theme-option]")).toBe(lines().at(-1));
  });

  test("makes place for the menu of another button", async () => {
    const { kind } = await show();
    await kind("Windows").click();
    await kind("Linux").click();

    expect(menus()).toHaveLength(1);
    expect(lines().map((option) => option.dataset.themeOption)).toEqual(stylesOf("linux"));
    await expect.element(kind("Windows")).toHaveAttribute("aria-expanded", "false");
  });

  test.each([
    [
      "the same button",
      async ({ kind }: Awaited<ReturnType<typeof show>>) => kind("Linux").click(),
    ],
    [
      "a press next to it",
      async ({ screen }: Awaited<ReturnType<typeof show>>) =>
        screen.getByRole("button", { name: "After" }).click(),
    ],
    ["Escape", async () => userEvent.keyboard("{Escape}")],
    [
      "another size of the browser window",
      async () => void window.dispatchEvent(new Event("resize")),
    ],
  ])("closes with %s and changes nothing", async (_name, close) => {
    const shown = await show();
    await shown.kind("Linux").click();
    await close(shown);

    await vi.waitFor(() => expect(menus()).toEqual([]));
    await expect.element(shown.screen.getByText("Current theme: Windows XP")).toBeVisible();
  });

  test("closes after a choice and changes the style", async () => {
    const { screen, kind } = await show();
    await kind("Various").click();
    await screen.getByRole("button", { name: "BeOS R5" }).click();

    expect(menus()).toEqual([]);
    await expect.element(screen.getByText("Current theme: BeOS R5")).toBeVisible();
    expect(document.cookie).toContain("theme=beOs");
  });
});

test("shows the names before the logos, and nothing moves when those arrive", async () => {
  // The pictures get their address only when the test says so, as on a slow connection.
  const waiting: [Element, string][] = [];
  const setAttribute = Element.prototype.setAttribute;
  vi.spyOn(Element.prototype, "setAttribute").mockImplementation(function (
    this: Element,
    name: string,
    value: string,
  ) {
    if (this instanceof HTMLImageElement && name === "src") waiting.push([this, value]);
    else setAttribute.call(this, name, value);
  });
  const places = () => all("button, p, img, [data-cy], [data-testid]").map(placeOf);

  const { screen, kind } = await show();
  await kind("Windows").click();
  await expect.element(screen.getByText("Windows 98")).toBeVisible();
  expect(waiting).toHaveLength(themeGroups.length + stylesOf("windows").length);
  const before = places();

  for (const [image, src] of waiting) setAttribute.call(image, "src", src);
  await Promise.all(waiting.map(([image]) => (image as HTMLImageElement).decode()));
  expect(places()).toEqual(before);
});

describe("the present style", () => {
  test("is the only one with a mark, and only in its own kind", async () => {
    const { kind } = await show("ubuntu2404");
    await kind("Linux").click();
    const pressed = lines().filter((option) => option.ariaPressed === "true");
    expect(pressed).toEqual([line("ubuntu2404")]);
    expect(marks().map((mark) => mark.closest("[data-theme-option]"))).toEqual(pressed);

    await kind("Windows").click();
    expect(marks()).toEqual([]);
    expect(lines().filter((option) => option.ariaPressed === "true")).toEqual([]);
  });

  test("gets the mark after a choice", async () => {
    const { screen, kind } = await show();
    await kind("Mac").click();
    await screen.getByRole("button", { name: "Mac OS X Leopard" }).click();
    await expect.element(screen.getByText("Current theme: Mac OS X Leopard")).toBeVisible();

    await kind("Mac").click();
    expect(marks().map((mark) => mark.closest("[data-theme-option]"))).toEqual([
      line("macLeopard"),
    ]);
  });

  const other = stylesOf("other");
  test.each([other[0], other[4], other.at(-1)!])(
    "is completely in view in a menu that is too low: %s",
    async (name) => {
      const { screen, kind } = await show(name, 300);
      await kind("Various").click();

      const list = line(name).parentElement!;
      expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
      const view = list.getBoundingClientRect();
      const chosen = line(name).getBoundingClientRect();
      expect(chosen.top).toBeGreaterThanOrEqual(view.top - 1);
      expect(chosen.bottom).toBeLessThanOrEqual(view.bottom + 1);

      const menu = menus()[0].getBoundingClientRect();
      expect(menu.top).toBeGreaterThanOrEqual(0);
      expect(menu.bottom).toBeLessThanOrEqual(300);
      expect(screen.getByTestId("window").element().scrollTop).toBe(0);
    },
  );
});

describe("with the keyboard", () => {
  test.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
  ])("%s opens and closes a menu, and the focus stays on the button", async (_name, key) => {
    const { kind } = await show();
    const button = kind("Linux").element() as HTMLElement;
    button.focus();

    await userEvent.keyboard(key);
    expect(menus()).toHaveLength(1);
    expect(focused()).toBe(button);
    await userEvent.keyboard(key);
    expect(menus()).toEqual([]);
    expect(focused()).toBe(button);
  });

  test("Tab goes through the styles to the next button, and then the menu is gone", async () => {
    const { kind } = await show();
    (kind("Linux").element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}");

    for (const option of lines()) {
      await userEvent.tab();
      expect(focused()).toBe(option);
    }
    await userEvent.tab();
    expect(focused()).toBe(kind("Various").element());
    expect(menus()).toEqual([]);
  });

  test("Shift+Tab goes back to the button and keeps the menu", async () => {
    const { kind } = await show();
    (kind("Linux").element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.tab({ shift: true });

    expect(focused()).toBe(kind("Linux").element());
    expect(menus()).toHaveLength(1);
  });

  test.each([
    ["a choice", "{Enter}", "Current theme: Ubuntu 8.04"],
    ["Escape", "{Escape}", "Current theme: Windows XP"],
  ])("the focus is on the button again after %s", async (_name, key, current) => {
    const { screen, kind } = await show();
    (kind("Linux").element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.tab();
    await userEvent.keyboard(key);

    expect(menus()).toEqual([]);
    expect(focused()).toBe(kind("Linux").element());
    await expect.element(screen.getByText(current)).toBeVisible();
  });
});

describe("for a screen reader", () => {
  test("a menu is a group with the name of its kind", async () => {
    const { screen, kind } = await show();
    await expect.element(screen.getByRole("group")).not.toBeInTheDocument();
    await kind("Various").click();
    await expect.element(screen.getByRole("group", { name: "Various", exact: true })).toBeVisible();
  });

  test("logos have no name of their own", async () => {
    const { kind } = await show();
    await kind("Various").click();
    const images = all("img");
    expect(images).toHaveLength(themeGroups.length + stylesOf("other").length);
    for (const image of images) expect(image.getAttribute("alt")).toBe("");
  });
});

test("every style is in the menus", () => {
  expect(themeGroups.flatMap(({ names }) => names)).toHaveLength(themeNames.length);
});
