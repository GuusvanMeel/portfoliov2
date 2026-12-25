import { expect, test, vi } from "vitest";
import { PinballRound } from "@/features/pinball/PinballRound";
import { loadTable } from "@/features/pinball/pinballTable";

vi.mock("@/features/pinball/pinballTable", () => ({
  loadTable: vi.fn(async () => ({
    canvas: null,
    soundIsOn: true,
    onRoundEnd: null,
    program: { _web_points: () => 0, _web_pause: () => {} },
  })),
  startRound: () => {},
  switchSound: () => {},
}));

const wait = () => new Promise((resolve) => setTimeout(resolve, 20));

test("loads when its window is there, once, and then runs at once", async () => {
  const round = new PinballRound();
  await wait();
  expect(loadTable).not.toHaveBeenCalled();

  round.enter();
  round.leave();
  round.enter();
  await vi.waitFor(() => expect(round.getSnapshot().state).toBe("running"));
  expect(loadTable).toHaveBeenCalledTimes(1);
});

test("waits when the visitor went somewhere else during the loading", async () => {
  const round = new PinballRound();
  round.enter();
  round.leave();
  await vi.waitFor(() => expect(round.getSnapshot().state).toBe("paused"));
});

test("starts nothing when the window is closed during the loading", async () => {
  const round = new PinballRound();
  round.enter();
  round.close();
  await wait();
  expect(round.getSnapshot().state).toBe("loading");
});
