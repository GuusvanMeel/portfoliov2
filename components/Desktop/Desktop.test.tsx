import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import Desktop from "@/components/Desktop/Desktop";
import { messages } from "@/content/en";
import { playSound } from "@/features/errors/errorSound";
import { saveNote } from "@/features/notepad/note";
import { testProject } from "@/features/projects/projectTestHelpers";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import type { ThemeName } from "@/features/theme/themeNames";

vi.mock("@/features/errors/errorSound", () => ({ loadSound: vi.fn(), playSound: vi.fn() }));

const icon = (name: string) => page.getByRole("button", { name, exact: true });
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const errors = () => all('[data-window-type="error"]');
const bodies = () => all('[data-cy="error-message"]').map((text) => text.textContent);
const okButtons = () => all('[data-cy="error-ok"]');
const placeOf = (window: HTMLElement) =>
  window.closest('[data-cy="draggable-window"]')!.getBoundingClientRect();

const expectErrors = (count: number) =>
  vi.waitFor(() => expect(errors()).toHaveLength(count), { timeout: 4_000 });
/** The series is complete: the button of the window in front has the focus. */
const expectFrontFocus = () =>
  vi.waitFor(() => expect(document.activeElement).toBe(okButtons().at(-1)), { timeout: 4_000 });

async function showDesktop(theme: ThemeName = "WinXP", projects = [testProject()]) {
  await render(
    <div style={{ position: "fixed", inset: 0 }}>
      <ThemeProvider initialTheme={theme} hasThemeCookie>
        <Desktop projects={projects} />
      </ThemeProvider>
    </div>,
  );
  await vi.waitFor(() => expect(all('[data-cy="window"]')).toHaveLength(2));
}

beforeEach(async () => {
  saveNote("");
  vi.clearAllMocks();
  await page.viewport(1280, 720);
});
afterEach(() => cleanup());

describe("icons", () => {
  test("are the projects, Notepad, the games and DO NOT PRESS, in that order", async () => {
    await showDesktop();

    expect(all("[data-desktop-icon]").map((button) => button.textContent)).toEqual([
      "Portfolio.exe",
      "Notepad.exe",
      "Space Cadet.exe",
      "Minesweeper.exe",
      "Snake.exe",
      "DO NOT PRESS.exe",
    ]);
  });

  test("of the programs are there without projects", async () => {
    await showDesktop("WinXP", []);

    expect(all("[data-desktop-icon]")).toHaveLength(5);
  });
});

describe("DO NOT PRESS", () => {
  test("opens ten windows, each further right and down, with other messages and a sound", async () => {
    await showDesktop();
    const start = performance.now();
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);

    expect(performance.now() - start).toBeLessThan(2_500); // the click itself takes time as well
    expect(new Set(bodies()).size).toBe(10);
    expect(playSound).toHaveBeenCalledTimes(10);
    expect(playSound).toHaveBeenCalledWith("/sounds/winXp.mp3");

    const places = errors().map(placeOf);
    places.slice(1).forEach((place, index) => {
      expect(place.left - places[index].left).toBeCloseTo(28);
      expect(place.top - places[index].top).toBeCloseTo(28);
    });
    expect(places[9].right).toBeLessThanOrEqual(1280);
    expect(places[9].bottom).toBeLessThanOrEqual(680);
  });

  test("gives error windows no minimize button, no icon and no entry in the bar", async () => {
    await showDesktop();
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);

    expect(all('[data-cy="taskbar-entry"]')).toHaveLength(2);
    expect(all('[data-window-type="error"] [data-cy="window-minimize"]')).toHaveLength(0);
    expect(all('[data-window-type="error"] .window-title-bar img')).toHaveLength(0);
  });

  test("closes from front to back with Enter, and ends on the icon", async () => {
    await showDesktop();
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);

    for (let left = 10; left > 0; left -= 1) {
      await expectFrontFocus();
      await userEvent.keyboard("{Enter}");
      await expectErrors(left - 1);
    }

    await expect.element(icon("DO NOT PRESS.exe")).toHaveFocus();
    expect(all('[data-cy="window"]')).toHaveLength(2);
  });

  test("does nothing during a series, and replaces the windows after it", async () => {
    await showDesktop();
    await icon("DO NOT PRESS.exe").dblClick();
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);
    await expectFrontFocus();
    expect(playSound).toHaveBeenCalledTimes(10);

    okButtons().at(-1)!.click();
    await expectErrors(9);
    const [first] = errors();
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);
    expect(document.contains(first)).toBe(false);
    expect(playSound).toHaveBeenCalledTimes(20);
  });

  test("goes on when a window is closed during the series", async () => {
    await showDesktop();
    await icon("DO NOT PRESS.exe").dblClick();
    await vi.waitFor(() => expect(errors().length).toBeGreaterThan(0));
    okButtons()[0].click();

    await expectErrors(9);
    await expectFrontFocus();
    expect(playSound).toHaveBeenCalledTimes(10);
  });

  test("leaves the focus where the visitor put it", async () => {
    await showDesktop();
    await icon("DO NOT PRESS.exe").dblClick();
    const field = document.querySelector<HTMLInputElement>('input[name="name"]')!;
    field.focus();
    await expectErrors(10);
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(document.activeElement).toBe(field);
  });

  test("uses messages of the chosen kind of system", async () => {
    await showDesktop("classicMac");
    await icon("DO NOT PRESS.exe").dblClick();
    await expectErrors(10);

    const { macintosh, windows, linux } = messages.errors.own;
    const count = (list: readonly { body: string }[]) =>
      bodies().filter((body) => list.some((message) => message.body === body)).length;
    expect(count(macintosh)).toBeGreaterThanOrEqual(2);
    expect(count([...windows, ...linux])).toBe(0);
  });
});

describe("Notepad", () => {
  const field = () => page.getByRole("textbox", { name: "Text", exact: true });

  test("can be typed in at once, also when it was open behind another window", async () => {
    await showDesktop();
    await icon("Notepad.exe").dblClick();
    await expect.element(field()).toHaveFocus();
    await userEvent.keyboard("one");

    document.querySelector<HTMLInputElement>('input[name="name"]')!.focus();
    await icon("Notepad.exe").dblClick();
    await expect.element(field()).toHaveFocus();
    await userEvent.keyboard(" two");

    await expect.element(field()).toHaveValue("one two");
    expect(all('[data-window-type="notepad"]')).toHaveLength(1);
    expect(all('[data-cy="taskbar-entry"]')).toHaveLength(3);
  });

  test("opens with Enter, without an empty line in the text", async () => {
    await showDesktop();
    await icon("Portfolio.exe").click();
    await userEvent.keyboard("{Tab}{Enter}");

    await expect.element(field()).toHaveFocus();
    await expect.element(field()).toHaveValue("");
  });

  test("keeps the text when the window is minimized or closed", async () => {
    await showDesktop();
    await icon("Notepad.exe").dblClick();
    await field().fill("kept\ntext");

    for (const button of ["window-minimize", "window-close"]) {
      document
        .querySelector<HTMLElement>(`[data-window-type="notepad"] [data-cy="${button}"]`)!
        .click();
      await vi.waitFor(() => expect(all('[data-window-type="notepad"]')).toHaveLength(0));
      await icon("Notepad.exe").dblClick();
      await expect.element(field()).toHaveValue("kept\ntext");
    }
  });

  test("takes at most 100,000 characters, and Tab leaves the field", async () => {
    await showDesktop();
    await icon("Notepad.exe").dblClick();
    expect(field().element().getAttribute("maxlength")).toBe("100000");

    await expect.element(field()).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    await expect.element(field()).not.toHaveFocus();
    await expect.element(field()).toHaveValue("");
  });
});

describe("games", () => {
  const game = () => all('[data-cy="game"]')[0];
  const button = (type: string, name: string) =>
    document.querySelector<HTMLElement>(`[data-window-type="${type}"] [data-cy="${name}"]`)!;
  const startSnake = async () => {
    await icon("Snake.exe").dblClick();
    await userEvent.keyboard("{ArrowUp}");
    await vi.waitFor(() => expect(game().dataset.state).toBe("running"));
  };

  test("keep their round when the window is minimized, and have one window", async () => {
    await showDesktop();
    await startSnake();
    button("snake", "window-minimize").click();
    await vi.waitFor(() => expect(game()).toBeUndefined());

    await icon("Snake.exe").dblClick();
    await vi.waitFor(() => expect(game()?.dataset.state).toBe("paused"));
    expect(all('[data-window-type="snake"]')).toHaveLength(1);
    expect(all('[data-cy="taskbar-entry"]')).toHaveLength(3);
  });

  test("start again after closing the window", async () => {
    await showDesktop();
    await startSnake();
    button("snake", "window-close").click();
    await vi.waitFor(() => expect(game()).toBeUndefined());

    await icon("Snake.exe").dblClick();
    await vi.waitFor(() => expect(game()?.dataset.state).toBe("ready"));
  });

  test("wait when another window comes to the front, also a second game", async () => {
    await showDesktop();
    await startSnake();
    await icon("Minesweeper.exe").dblClick();

    await vi.waitFor(() => expect(game().dataset.state).toBe("paused"));
  });

  test("have the same picture on the desktop, in the title bar and in the bar", async () => {
    await showDesktop();
    await icon("Snake.exe").dblClick();
    await vi.waitFor(() => expect(game()).toBeDefined());

    for (const place of [
      '[data-icon-id="snake"]',
      '[data-window-type="snake"] .window-title-bar',
      '[data-cy="taskbar-entry"][data-active="true"]',
    ]) {
      const picture = document.querySelector<HTMLImageElement>(`${place} img`)!;
      expect(decodeURIComponent(picture.src)).toContain("/icons/games/snake.png");
    }
  });
});
