import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const runUrl = "https://github.com/example/runs/1";
const runs = (...statuses: string[]) =>
  Response.json({ workflow_runs: statuses.map((status) => ({ status, html_url: runUrl })) });
const fakeFetch = (reply: () => Response) => vi.fn<typeof fetch>(async () => reply());

let refuseWhilePipelineRuns: typeof import("./pipelineGuard").refuseWhilePipelineRuns;

beforeEach(async () => {
  // The last answer is remembered, so every test starts with a new copy.
  vi.resetModules();
  ({ refuseWhilePipelineRuns } = await import("./pipelineGuard"));
});

afterEach(() => vi.restoreAllMocks());

describe("refuseWhilePipelineRuns", () => {
  test.each(["queued", "in_progress", "waiting"])("refuses while a run is %s", async (status) => {
    const request = fakeFetch(() => runs("completed", status));

    await expect(refuseWhilePipelineRuns({}, request)).rejects.toThrow(runUrl);
  });

  test("allows it when every run is finished", async () => {
    const request = fakeFetch(() => runs("completed", "completed"));

    await expect(refuseWhilePipelineRuns({}, request)).resolves.toBeUndefined();
  });

  test("never stops the pipeline itself, and asks nothing there", async () => {
    const request = fakeFetch(() => runs("in_progress"));

    await expect(refuseWhilePipelineRuns({ CI: "true" }, request)).resolves.toBeUndefined();
    expect(request).not.toHaveBeenCalled();
  });

  test("asks at most once a minute, and sees a run that started later", async () => {
    const start = 1_000_000;
    const free = fakeFetch(() => runs("completed"));
    const busy = fakeFetch(() => runs("in_progress"));

    await refuseWhilePipelineRuns({}, free, start);
    await refuseWhilePipelineRuns({}, busy, start + 59_999);
    expect(busy).not.toHaveBeenCalled();

    await expect(refuseWhilePipelineRuns({}, busy, start + 60_000)).rejects.toThrow(runUrl);
    // A refusal is not remembered as "free".
    await expect(refuseWhilePipelineRuns({}, busy, start + 60_001)).rejects.toThrow(runUrl);
  });

  test.each([
    ["GitHub refuses", () => new Response("", { status: 403 })],
    ["the answer is something else", () => new Response("<html>")],
    [
      "there is no internet",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
  ])("only warns when %s", async (_, reply) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    await expect(refuseWhilePipelineRuns({}, fakeFetch(reply))).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
  });
});
