import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import SnakeApp from "@/components/apps/SnakeApp/SnakeApp";
import { onRoundFinished } from "@/features/games/finishedRounds";
import { keepRoundsOf } from "@/features/games/roundStore";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

const showGame = () =>
  render(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <SnakeApp windowId="snake" active />
    </ThemeProvider>,
  );
const field = () => document.querySelector<HTMLElement>('[data-cy="snake-field"]')!;
const text = (name: string) => document.querySelector(`[data-cy="game-${name}"]`)?.textContent;
const head = () => {
  const { cx, cy } = (document.querySelector('[data-cy="snake-head"]') as SVGCircleElement)
    .attributes as never as {
    cx: Attr;
    cy: Attr;
  };
  return [Number(cx.value) - 0.5, Number(cy.value) - 0.5];
};

beforeEach(() => {
  localStorage.clear();
  // The first food is two squares to the right of the head, the next one is out of the way.
  vi.spyOn(Math, "random").mockReturnValue(0.5277);
});
afterEach(async () => {
  vi.restoreAllMocks();
  await cleanup();
  keepRoundsOf([]);
});

test("starts with an arrow, eats, grows, and ends at the wall with its points", async () => {
  const receiver = vi.fn();
  const stop = onRoundFinished(receiver);
  await showGame();
  await vi.waitFor(() => expect(document.activeElement).toBe(field()));
  expect(text("status")).toBe("Press an arrow to start");

  await userEvent.keyboard("{ArrowRight}");
  await vi.waitFor(() => expect(text("status")).toBe("1 point"));
  expect(field().dataset.length).toBe("4");

  await vi.waitFor(() => expect(text("over")).toBe("Game over: 1 point"), { timeout: 4_000 });
  expect(head()).toEqual([19, 10]);
  expect(receiver).toHaveBeenCalledTimes(1);
  expect(receiver.mock.calls[0][0]).toMatchObject({ game: "snake", level: "normal", result: 1 });
  stop();
});

test("moves at 6 squares per second", async () => {
  await showGame();
  await vi.waitFor(() => expect(document.activeElement).toBe(field()));
  await userEvent.keyboard("{ArrowUp}");
  const start = performance.now();
  await vi.waitFor(() => expect(head()).toEqual([10, 4]), { timeout: 2_000, interval: 5 });

  const seconds = (performance.now() - start) / 1_000;
  expect(seconds).toBeGreaterThan(0.8);
  expect(seconds).toBeLessThan(1.2);
});

test.each([
  ["w", [10, 9]],
  ["A", [7, 10]],
  ["s", [10, 11]],
  ["D", [11, 10]],
])("starts with %s", async (key, place) => {
  await showGame();
  await vi.waitFor(() => expect(document.activeElement).toBe(field()));
  await userEvent.keyboard(key);
  await vi.waitFor(() => expect(head()).toEqual(place), { interval: 5 });
});

test("a round without points is not kept", async () => {
  await showGame();
  await vi.waitFor(() => expect(document.activeElement).toBe(field()));
  await userEvent.keyboard("{ArrowUp}");
  await vi.waitFor(() => expect(text("over")).toBe("Game over: 0 points"), { timeout: 4_000 });
  expect(localStorage).toHaveLength(0);
});

test("the arrows do not scroll, and other keys are left alone", async () => {
  await showGame();
  const press = (key: string, ctrlKey = false) => {
    const event = new KeyboardEvent("keydown", { key, ctrlKey, bubbles: true, cancelable: true });
    field().dispatchEvent(event);
    return event.defaultPrevented;
  };
  expect(press("ArrowDown")).toBe(true);
  expect(press("d", true)).toBe(false);
  expect(press("Tab")).toBe(false);
});
