import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import GameFrame from "@/components/GameFrame/GameFrame";
import { saveResult } from "@/features/games/bestResults";
import { finishedRound, TestRound } from "@/features/games/gameTestHelpers";
import { keepRoundsOf } from "@/features/games/roundStore";
import { useRound } from "@/features/games/useRound";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themes } from "@/features/theme/themes";

let round: TestRound;

function TestGame({ active = true, secret = false }) {
  const game = useRound("test-window", active, () => (round = new TestRound()));

  return (
    <GameFrame
      round={game.round}
      snapshot={game.snapshot}
      active={active}
      status="busy"
      ending="the end"
      hiddenDuringPause={secret}
    >
      <button data-game-field="" style={{ width: 400, height: 400 }}>
        field
      </button>
    </GameFrame>
  );
}

const inTheme = (game: React.ReactNode) => (
  <ThemeProvider initialTheme="WinXP" hasThemeCookie>
    {game}
  </ThemeProvider>
);
const find = (name: string) => document.querySelector<HTMLElement>(`[data-cy="game-${name}"]`);
const button = (name: string) => page.getByRole("button", { name, exact: true });
const state = () => document.querySelector<HTMLElement>('[data-cy="game"]')!.dataset.state;
const results = () =>
  [...document.querySelectorAll<HTMLElement>('[data-cy="best-result"]')].map(
    (row) => row.textContent,
  );

beforeEach(() => localStorage.clear());
afterEach(async () => {
  vi.restoreAllMocks();
  await cleanup();
  keepRoundsOf([]);
});

describe("pause", () => {
  test("comes when another window is in front, and ends with Continue", async () => {
    const { rerender } = await render(inTheme(<TestGame />));
    await button("New game").click();
    await vi.waitFor(() => expect(state()).toBe("running"));

    await rerender(inTheme(<TestGame active={false} />));
    expect(state()).toBe("paused");
    const { time } = round;
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(round.time).toBe(time);

    await rerender(inTheme(<TestGame />));
    expect(state()).toBe("paused");
    await expect.element(button("Continue")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(state()).toBe("running");
    await expect.element(button("field")).toHaveFocus();
    await vi.waitFor(() => expect(round.time).toBeGreaterThan(time));
  });

  test("comes when the page is hidden or the window is not drawn", async () => {
    const { rerender } = await render(inTheme(<TestGame />));
    await button("New game").click();
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.waitFor(() => expect(state()).toBe("paused"));

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    await button("Continue").click();
    expect(state()).toBe("running");

    await rerender(inTheme(null));
    expect(round.getSnapshot().state).toBe("paused");
    await rerender(inTheme(<TestGame />));
    expect(state()).toBe("paused");
  });

  test("hides the field only when looking at it helps", async () => {
    const { rerender } = await render(inTheme(<TestGame secret />));
    await button("New game").click();
    await rerender(inTheme(<TestGame secret active={false} />));
    const { content } = themes.WinXP.window;
    expect(find("paused")!.className).toContain(content);

    await rerender(inTheme(<TestGame active={false} />));
    expect(find("paused")!.className).not.toContain(content);
  });

  test("keeps the field out of reach", async () => {
    const { rerender } = await render(inTheme(<TestGame />));
    await button("New game").click();
    await rerender(inTheme(<TestGame active={false} />));
    expect(document.querySelector("[data-game-field]")!.closest("[inert]")).not.toBeNull();
  });
});

describe("best results and controls", () => {
  test("say that there are none yet, and close again", async () => {
    await render(inTheme(<TestGame />));
    await button("High scores").click();
    expect(find("best-panel")!.textContent).toContain("No high scores yet");

    await button("Close").click();
    expect(find("best-panel")).toBeNull();
    await expect.element(button("field")).toHaveFocus();
  });

  test("pause a running round, and show Continue after closing", async () => {
    await render(inTheme(<TestGame />));
    await button("New game").click();
    await button("Controls").click();
    expect(state()).toBe("paused");
    expect(find("controls-panel")!.textContent).toContain("Do not hit the wall");

    await button("Controls").click();
    expect(find("controls-panel")).toBeNull();
    await expect.element(button("Continue")).toHaveFocus();
  });

  test("open by themselves with the new result marked", async () => {
    [30, 20, 10].forEach((result) => saveResult(finishedRound({ result })));
    await render(inTheme(<TestGame />));
    await button("New game").click();
    round.end(25);

    await vi.waitFor(() => expect(find("best-panel")).not.toBeNull());
    expect(results().map((row) => row!.match(/\d+ points/)![0])).toEqual([
      "30 points",
      "25 points",
      "20 points",
      "10 points",
    ]);
    const marked = document.querySelectorAll("[data-new]");
    expect(marked).toHaveLength(1);
    expect(marked[0].textContent).toContain("25 points");
    expect(marked[0].textContent).toContain("New!");
    expect(find("over")!.textContent).toBe("the end");

    await button("New game").click();
    expect(find("best-panel")).toBeNull();
    expect(state()).toBe("running");
    expect(find("over")!.textContent).toBe("");
  });

  test("stay away when the result is not one of the best, or does not count", async () => {
    [50, 40, 30, 20, 10].forEach((result) => saveResult(finishedRound({ result })));
    await render(inTheme(<TestGame />));

    for (const result of [5, null]) {
      await button("New game").click();
      round.end(result);
      await vi.waitFor(() => expect(find("over")!.textContent).toBe("the end"));
      expect(find("best-panel")).toBeNull();
    }
  });
});

test("New game during a round starts at once, without a result", async () => {
  await render(inTheme(<TestGame />));
  await button("New game").click();
  const { number } = round.getSnapshot();
  await button("New game").click();

  expect(round.getSnapshot()).toMatchObject({ state: "running", number: number + 1 });
  expect(localStorage).toHaveLength(0);
});
