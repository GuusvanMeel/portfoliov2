import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import MinesweeperApp from "@/components/apps/MinesweeperApp/MinesweeperApp";
import { readBestResults } from "@/features/games/bestResults";
import { onRoundFinished } from "@/features/games/finishedRounds";
import { keepRoundsOf } from "@/features/games/roundStore";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

const showGame = (active = true) =>
  render(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <MinesweeperApp windowId="mines" active={active} />
    </ThemeProvider>,
  );
const square = (index: number) => document.querySelector<HTMLElement>(`[data-square="${index}"]`)!;
const click = (index: number, button: "left" | "right" = "left") =>
  userEvent.click(square(index), { button });
const text = (name: string) => document.querySelector(`[data-cy="game-${name}"]`)?.textContent;
const count = (state: string) => document.querySelectorAll(`[data-square-state="${state}"]`).length;

beforeEach(() => {
  localStorage.clear();
  // The mines are the first ten squares: 0 to 9.
  vi.spyOn(Math, "random").mockReturnValue(0);
});
afterEach(async () => {
  vi.restoreAllMocks();
  await cleanup();
  keepRoundsOf([]);
});

describe("with the mouse", () => {
  test("opens squares, starts the clock, and wins", async () => {
    const receiver = vi.fn();
    const stop = onRoundFinished(receiver);
    await showGame();
    expect(text("status")).toBe("Mines: 10 · Time: 0");

    await click(10);
    expect(square(10).textContent).toBe("4");
    await vi.waitFor(() => expect(text("status")).toBe("Mines: 10 · Time: 1"), { timeout: 2_000 });

    await click(80);
    expect(text("over")).toMatch(/^You won in 1\.\d s$/);
    expect(readBestResults("minesweeper", "beginner")).toHaveLength(1);
    expect(receiver.mock.calls[0][0]).toMatchObject({ game: "minesweeper", level: "beginner" });
    stop();
  });

  test("loses on a mine: all mines are shown and nothing is reported", async () => {
    await showGame();
    await click(10);
    await click(3);

    expect(text("over")).toBe("You hit a mine");
    expect(count("mine")).toBe(10);
    expect(localStorage).toHaveLength(0);

    await click(50);
    expect(count("number")).toBe(1);
  });

  test("sets a flag with the right button, which keeps the square closed", async () => {
    await showGame();
    await click(3, "right");
    expect(square(3).dataset.squareState).toBe("flag");
    expect(text("status")).toBe("Mines: 9 · Time: 0");

    await click(3);
    expect(square(3).dataset.squareState).toBe("flag");
    await click(3, "right");
    expect(square(3).dataset.squareState).toBe("closed");
  });
});

describe("with the keyboard", () => {
  test("moves with the arrows, not over the edges, and opens and flags", async () => {
    await showGame();
    await vi.waitFor(() => expect(document.activeElement).toBe(square(0)));
    await userEvent.keyboard("{ArrowUp}{ArrowLeft}f");
    expect(square(0).dataset.squareState).toBe("flag");

    await userEvent.keyboard("{ArrowDown}{ArrowRight}{Enter}");
    expect(square(10).textContent).toBe("4");
    expect(square(10).getAttribute("aria-label")).toBe("Row 2, column 2: 4 mines around it");

    await userEvent.keyboard("{ArrowDown>7/}{ArrowRight>7/} ");
    expect(square(80).dataset.squareState).toBe("empty");
    expect(text("over")).toMatch(/^You won/);
  });

  test("a key that is held down opens nothing", async () => {
    await showGame();
    await vi.waitFor(() => expect(document.activeElement).toBe(square(0)));
    const held = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    square(0).dispatchEvent(held);
    expect(held.defaultPrevented).toBe(true);
  });

  test("Tab goes to one square of the field", async () => {
    await showGame();
    expect(document.querySelectorAll('[data-square][tabindex="0"]')).toHaveLength(1);
  });
});

describe("levels", () => {
  test("give a new field of their size, with their own list", async () => {
    await showGame();
    await click(80);
    expect(document.querySelectorAll('[data-cy="best-result"]')).toHaveLength(1);

    for (const [name, squares, mines] of [
      ["Expert", 480, 99],
      ["Intermediate", 256, 40],
    ] as const) {
      const button = page.getByRole("button", { name, exact: true });
      await button.click();
      await expect.element(button).toHaveAttribute("aria-pressed", "true");
      expect(document.querySelectorAll("[data-square]")).toHaveLength(squares);
      expect(text("status")).toBe(`Mines: ${mines} · Time: 0`);
      expect(document.querySelectorAll('[data-cy="best-result"]')).toHaveLength(0);
    }
  });

  test("a smaller field still has a square for the keyboard", async () => {
    await showGame();
    await page.getByRole("button", { name: "Expert", exact: true }).click();
    await click(479, "right");
    await page.getByRole("button", { name: "Beginner", exact: true }).click();
    await vi.waitFor(() => expect(document.activeElement).toBe(square(0)));
  });
});

test("the field is hidden during a pause", async () => {
  const { rerender } = await showGame();
  await click(10);
  await rerender(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <MinesweeperApp windowId="mines" active={false} />
    </ThemeProvider>,
  );
  expect(document.querySelector('[data-cy="game-paused"][data-hides-field]')).not.toBeNull();
});
