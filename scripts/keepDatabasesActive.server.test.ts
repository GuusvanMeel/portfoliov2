import { describe, expect, test, vi } from "vitest";
import {
  keepDatabasesActive,
  readTargets,
  reportLines,
  type DatabaseTarget,
} from "./keepDatabasesActive";

const live: DatabaseTarget = { name: "live", url: "https://live.example", anonKey: "live-key" };
const testDb: DatabaseTarget = { name: "test", url: "https://test.example/", anonKey: "test-key" };

const answer = (status: number, body = "[]") => new Response(body, { status });
const fakeFetch = (reply: (url: string) => Response | Promise<Response>) =>
  vi.fn<typeof fetch>(async (input) => reply(String(input)));

describe("keepDatabasesActive", () => {
  test("reads five times from each database and never writes", async () => {
    const request = fakeFetch(() => answer(200));
    const results = await keepDatabasesActive([live, testDb], request);

    expect(results).toEqual([
      { name: "live", ok: true },
      { name: "test", ok: true },
    ]);
    for (const [host, key] of [
      ["live", "live-key"],
      ["test", "test-key"],
    ]) {
      const calls = request.mock.calls.filter(([url]) => String(url).includes(`//${host}.`));
      expect(calls).toHaveLength(5);
      for (const [url, init] of calls) {
        expect(url).toBe(`https://${host}.example/rest/v1/projects?select=id&limit=1`);
        expect(init?.method ?? "GET").toBe("GET");
        expect(init?.headers).toEqual({ apikey: key, Authorization: `Bearer ${key}` });
        expect(init?.signal).toBeInstanceOf(AbortSignal);
      }
    }
  });

  test.each([
    ["an HTTP error", () => answer(540, "paused: https://live.example"), "HTTP 540"],
    [
      "a network error",
      () => Promise.reject(new Error("getaddrinfo ENOTFOUND live.example live-key")),
      "no answer",
    ],
  ])("reports %s and still calls the other database", async (_name, failure, reason) => {
    const request = fakeFetch((url) => (url.includes("//live.") ? failure() : answer(200)));
    const results = await keepDatabasesActive([live, testDb], request);

    expect(results).toEqual([
      { name: "live", ok: false, reason },
      { name: "test", ok: true },
    ]);
    expect(reportLines(results)).toEqual([
      `::error::live: failed (${reason})`,
      "test: 5 reads succeeded",
    ]);
  });

  test("fails when only a later read fails", async () => {
    let count = 0;
    const request = fakeFetch(() => answer((count += 1) === 5 ? 503 : 200));

    expect(await keepDatabasesActive([live], request)).toEqual([
      { name: "live", ok: false, reason: "HTTP 503" },
    ]);
  });

  test("reports missing settings without sending a request", async () => {
    const request = fakeFetch(() => answer(200));
    const targets = readTargets({
      LIVE_SUPABASE_URL: " ",
      LIVE_SUPABASE_ANON_KEY: "live-key",
      TEST_SUPABASE_URL: "https://test.example",
      TEST_SUPABASE_ANON_KEY: "test-key",
    });
    const results = await keepDatabasesActive(targets, request);

    expect(results[0]).toEqual({ name: "live", ok: false, reason: "missing settings" });
    expect(results[1]).toEqual({ name: "test", ok: true });
    expect(request).toHaveBeenCalledTimes(5);
  });
});
