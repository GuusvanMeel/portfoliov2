import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import StartMenu from "@/components/StartMenu/StartMenu";
import { ThemeProvider, useTheme } from "@/features/theme/ThemeProvider";
import type { ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import type { MenuApp } from "@/features/windows/types";

const onOpenApp = vi.fn<(app: MenuApp) => void>();

function ChooseWin98() {
  const { setTheme } = useTheme();
  return (
    <button type="button" onClick={() => setTheme("Win98")}>
      Win98
    </button>
  );
}

async function show() {
  const screen = await render(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <input aria-label="Outside" />
      <ChooseWin98 />
      <div style={{ position: "fixed", bottom: 0, left: 0 }}>
        <StartMenu onOpenApp={onOpenApp} />
      </div>
    </ThemeProvider>,
  );

  return { screen, button: screen.getByRole("button", { name: "GuusOS" }) };
}

const menu = () => document.querySelector('[data-cy="start-menu"]');
const items = () => [...document.querySelectorAll<HTMLElement>('[data-cy="start-menu-item"]')];

/** The program icon is for projects, which are not in the menu. */
/** Notepad and the projects are on the desktop, not in the menu. */
function menuIconsOf(theme: ThemeName) {
  const { project, notepad, ...menuIcons } = themes[theme].icons.files;
  return { project, notepad, menuIcons };
}

const iconFiles = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLImageElement>('[data-cy="theme-icon"]')].map((icon) => [
      icon.dataset.icon,
      icon.getAttribute("src"),
    ]),
  );

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("StartMenu", () => {
  test("lists the apps and Admin login in order", async () => {
    const { screen, button } = await show();
    expect(menu()).toBeNull();
    await expect.element(button).toHaveAttribute("aria-expanded", "false");

    await button.click();
    await expect.element(button).toHaveAttribute("aria-expanded", "true");
    expect(items().map((item) => item.textContent)).toEqual([
      "Theme switcher",
      "About me",
      "Contact",
      "Admin login",
    ]);
    await expect
      .element(screen.getByRole("link", { name: "Admin login" }))
      .toHaveAttribute("href", "/admin");
  });

  test.each([
    ["Theme switcher", "theme-switcher"],
    ["About me", "about"],
    ["Contact", "contact"],
  ])("opens %s with a click", async (name, app) => {
    const { screen, button } = await show();
    await button.click();
    await screen.getByRole("button", { name }).click();

    expect(onOpenApp).toHaveBeenCalledExactlyOnceWith(app);
    expect(menu()).toBeNull();
    await expect.element(button).toHaveFocus();
  });

  test.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
  ])("opens an app with Tab and %s", async (_name, key) => {
    const { button } = await show();
    (button.element() as HTMLElement).focus();
    await userEvent.keyboard(key);
    await userEvent.tab();
    expect(document.activeElement).toBe(items()[0]);

    await userEvent.tab();
    await userEvent.keyboard(key);
    expect(onOpenApp).toHaveBeenCalledExactlyOnceWith("about");
    expect(menu()).toBeNull();
    await expect.element(button).toHaveFocus();
  });

  test("shows the icons of the current theme, without changing the names", async () => {
    const { screen, button } = await show();
    await button.click();
    expect(iconFiles()).toEqual(menuIconsOf("WinXP").menuIcons);
    for (const name of ["Theme switcher", "About me", "Contact"]) {
      await expect.element(screen.getByRole("button", { name, exact: true })).toBeVisible();
    }

    await screen.getByRole("button", { name: "Win98" }).click();
    await button.click();
    expect(iconFiles()).toEqual(menuIconsOf("Win98").menuIcons);
  });

  test("closes with Escape and returns to the button", async () => {
    const { button } = await show();
    await button.click();
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");

    expect(menu()).toBeNull();
    await expect.element(button).toHaveFocus();
    expect(onOpenApp).not.toHaveBeenCalled();
  });

  test("leaves the focus alone when Escape is pressed with a closed menu", async () => {
    const { screen } = await show();
    const outside = screen.getByLabelText("Outside");
    await outside.click();
    await userEvent.keyboard("{Escape}");

    await expect.element(outside).toHaveFocus();
  });

  test("closes when Tab goes past the last item", async () => {
    const { button } = await show();
    await button.click();
    for (const item of items()) {
      await userEvent.tab();
      expect(document.activeElement).toBe(item);
    }

    await userEvent.tab({ shift: true });
    expect(menu()).not.toBeNull();
    (button.element() as HTMLElement).focus();
    await userEvent.tab({ shift: true });
    expect(menu()).toBeNull();
  });

  test("closes on a press outside and leaves the focus there", async () => {
    const { screen, button } = await show();
    const outside = screen.getByLabelText("Outside");
    await button.click();
    await outside.click();

    expect(menu()).toBeNull();
    await expect.element(outside).toHaveFocus();
  });
});
