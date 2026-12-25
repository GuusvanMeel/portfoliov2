import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import PinballApp from "@/components/apps/PinballApp/PinballApp";
import { onRoundFinished } from "@/features/games/finishedRounds";
import { keepRoundsOf } from "@/features/games/roundStore";
import { loadTable, volume } from "@/features/pinball/pinballTable";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

// These tests use the real program of public/pinball/. It is loaded once and stays, as in a visit.

const game = (active = true) => (
  <ThemeProvider initialTheme="WinXP" hasThemeCookie>
    <input aria-label="other field" />
    <PinballApp windowId="pinball" active={active} />
  </ThemeProvider>
);
const find = (name: string) => document.querySelector<HTMLElement>(`[data-cy="${name}"]`);
const state = () => find("game")?.dataset.state;
const canvas = () => document.querySelector<HTMLCanvasElement>("canvas")!;
const program = async () => (await loadTable(new AbortController().signal, () => {})).program;
const pictures = (count: number) =>
  new Promise<void>((resolve) => {
    const next = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => next(left - 1));
    next(count);
  });
const press = (type: "keydown" | "keyup", key: string, code: string, keyCode: number) =>
  canvas().dispatchEvent(new KeyboardEvent(type, { key, code, keyCode, bubbles: true }));

const running = () => vi.waitFor(() => expect(state()).toBe("running"), { timeout: 15_000 });

async function launch() {
  const { _web_skip: skip } = await program();
  press("keydown", " ", "Space", 32);
  await pictures(2);
  skip(1_500);
  press("keyup", " ", "Space", 32);
  await pictures(2);
}

async function playToTheEnd() {
  const { _web_skip: skip } = await program();
  skip(8_000);
  for (let ball = 0; ball < 40 && state() === "running"; ball += 1) {
    await launch();
    skip(25_000);
    await pictures(2);
  }
  await vi.waitFor(() => expect(state()).toBe("finished"));
}

beforeEach(() => localStorage.clear());
afterEach(async () => {
  vi.restoreAllMocks();
  await cleanup();
  keepRoundsOf([]);
});

describe("loading", () => {
  // The first test: the program is not there yet.
  test("shows progress, says when it fails, and works when it is tried again", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const request = vi.spyOn(globalThis, "fetch");
    request.mockImplementationOnce(async () => new Response("", { status: 404 }));
    await render(game());
    await vi.waitFor(() => expect(state()).toBe("failed"));
    expect(log).toHaveBeenCalled();
    expect(find("pinball-failed")!.textContent).toContain("could not be loaded");
    expect(find("game-menu")).toBeNull();

    const seen: number[] = [];
    const observer = new MutationObserver(() => {
      const bar = find("pinball-progress") as HTMLProgressElement | null;
      if (bar) seen.push(bar.value);
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    await page.getByRole("button", { name: "Try again" }).click();
    await running();
    observer.disconnect();

    // The sizes in pinballTable.ts are those of the files.
    expect(Math.max(...seen)).toBe(1);
    expect(Math.min(...seen)).toBeLessThan(1);
    expect(seen).toEqual(seen.toSorted((one, two) => one - two));
    expect(document.activeElement).toBe(canvas());
  });

  test("happens once per visit", async () => {
    const request = vi.spyOn(globalThis, "fetch");
    await render(game());
    await running();
    expect(request).not.toHaveBeenCalled();
  });
});

describe("a round", () => {
  test("ends after the last ball, and its points are reported", async () => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    await render(game());
    await running();
    await playToTheEnd();
    stop();

    const points = (await program())._web_points();
    expect(points).toBeGreaterThan(0);
    expect(receiver).toHaveBeenCalledTimes(1);
    expect(receiver.mock.calls[0][0]).toMatchObject({
      game: "pinball",
      level: "normal",
      result: points,
      rules: 1,
    });
    expect(find("game-over")!.textContent).toBe(
      `Game over: ${points.toLocaleString("en-US")} points`,
    );
    expect(find("best-result")!.textContent).toContain(points.toLocaleString("en-US"));
  });

  test("with a cheat code is not kept, and the next one is clean", async () => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    await render(game());
    await running();
    (await program())._web_skip(8_000);
    for (const key of "gmax") {
      const keyCode = key.toUpperCase().charCodeAt(0);
      press("keydown", key, `Key${key.toUpperCase()}`, keyCode);
      press("keyup", key, `Key${key.toUpperCase()}`, keyCode);
      await pictures(2);
    }
    await playToTheEnd();
    expect(find("game-over")!.textContent).toContain("with a cheat code");
    expect(receiver).not.toHaveBeenCalled();

    await page.getByRole("button", { name: "New game" }).click();
    await running();
    await playToTheEnd();
    expect(receiver).toHaveBeenCalledTimes(1);
    stop();
  });

  test("stands still during a pause and goes on after it", async () => {
    const { rerender } = await render(game());
    await running();
    (await program())._web_skip(8_000);
    await launch();
    await rerender(game(false));
    expect(state()).toBe("paused");
    await pictures(2);
    const picture = canvas().toDataURL();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(canvas().toDataURL() === picture, "same picture").toBe(true);

    await rerender(game());
    await page.getByRole("button", { name: "Continue" }).click();
    await running();
    await vi.waitFor(() => expect(canvas().toDataURL() !== picture, "another picture").toBe(true));
  });

  test("is silent when the window is closed, and the table stays for the next time", async () => {
    await render(game());
    await running();
    const pause = vi.spyOn(await program(), "_web_pause");
    keepRoundsOf([]);
    expect(pause).toHaveBeenLastCalledWith(1);
  });
});

describe("the window", () => {
  test("shows only the table, and how to start until a key is pressed", async () => {
    await render(game());
    await running();
    expect(find("game")!.querySelectorAll("button")).toHaveLength(0);
    expect(find("pinball-hint")!.textContent).toContain("Esc");

    press("keydown", "z", "KeyZ", 90);
    press("keyup", "z", "KeyZ", 90);
    await vi.waitFor(() => expect(find("pinball-hint")).toBeNull());
  });

  test("has a menu under Esc, which gives the keys back to the table", async () => {
    await render(game());
    await running();
    await vi.waitFor(() => expect(document.activeElement).toBe(canvas()));
    await userEvent.keyboard("{Escape}");
    expect(state()).toBe("paused");
    expect(document.activeElement).toBe(find("game-continue"));
    expect(find("game-menu")!.textContent).toContain("High scores");

    await userEvent.keyboard("{Escape}");
    expect(state()).toBe("running");
    expect(find("game-menu")).toBeNull();
    expect(document.activeElement).toBe(canvas());
  });
});

describe("controls", () => {
  test("leave the keys of another field alone", async () => {
    await render(game());
    await running();
    const field = page.getByRole("textbox", { name: "other field" });
    await field.click();
    await userEvent.keyboard("zx / .");
    await expect.element(field).toHaveValue("zx / .");
  });

  test("Tab leaves the table, and keys for the browser do not reach the program", async () => {
    await render(game());
    await running();
    await vi.waitFor(() => expect(document.activeElement).toBe(canvas()));
    const seen = vi.fn();
    canvas().addEventListener("keydown", seen);
    for (const init of [{ key: "F5" }, { key: "r", ctrlKey: true }, { key: "Tab" }]) {
      const event = new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true });
      canvas().dispatchEvent(event);
      expect(event.defaultPrevented, init.key).toBe(false);
    }
    expect(seen).not.toHaveBeenCalled();

    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(document.activeElement).not.toBe(canvas());
  });

  test("sound goes off and on, and the choice stays for the next window", async () => {
    await render(game());
    await running();
    const sound = vi.spyOn(await program(), "_web_sound");
    await userEvent.keyboard("{Escape}");
    await page.getByRole("button", { name: "Sound: on" }).click();
    expect(sound).toHaveBeenLastCalledWith(0, volume);

    await cleanup();
    keepRoundsOf([]);
    await render(game());
    await running();
    await vi.waitFor(() => expect(document.activeElement).toBe(canvas()));
    await userEvent.keyboard("{Escape}");
    await page.getByRole("button", { name: "Sound: off" }).click();
    expect(sound).toHaveBeenLastCalledWith(1, volume);
  });
});
