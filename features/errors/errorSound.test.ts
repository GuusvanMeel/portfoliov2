import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const src = "/sounds/win95.mp3";

let pages = 0;

async function loadModule() {
  pages += 1;
  // Another address gives a new copy of the module.
  const address = `/features/errors/errorSound.ts?page=${pages}`;
  return import(/* @vite-ignore */ address) as Promise<
    typeof import("@/features/errors/errorSound")
  >;
}

beforeEach(() => {
  // Nobody pressed anything in this test, so the browser would keep the sound waiting.
  vi.spyOn(AudioContext.prototype, "state", "get").mockReturnValue("running");
});
afterEach(() => vi.restoreAllMocks());

describe("error sound", () => {
  test("is loaded once and starts every time", async () => {
    const start = vi.spyOn(AudioBufferSourceNode.prototype, "start");
    const request = vi.spyOn(globalThis, "fetch");
    const { loadSound, playSound } = await loadModule();
    await loadSound(src);

    await Promise.all([playSound(src), playSound(src), playSound(src)]);

    expect(start).toHaveBeenCalledTimes(3);
    expect(request).toHaveBeenCalledTimes(1);
  });

  test("is left out when it comes too late", async () => {
    const start = vi.spyOn(AudioBufferSourceNode.prototype, "start");
    const answer = await fetch(src);
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(answer), 200)),
    );
    const { playSound } = await loadModule();

    await playSound(src);

    expect(start).not.toHaveBeenCalled();
  });

  test("is left out without an error when there is none, and is tried again later", async () => {
    const start = vi.spyOn(AudioBufferSourceNode.prototype, "start");
    const request = vi.spyOn(globalThis, "fetch");
    request.mockResolvedValueOnce(new Response("", { status: 404 }));
    request.mockRejectedValueOnce(new TypeError("offline"));
    const { loadSound, playSound } = await loadModule();

    await expect(playSound(src)).resolves.toBeUndefined();
    await expect(playSound(src)).resolves.toBeUndefined();
    expect(start).not.toHaveBeenCalled();

    await loadSound(src);
    await playSound(src);
    expect(start).toHaveBeenCalledTimes(1);
  });

  test("is left out without an error in a browser that plays nothing", async () => {
    const { loadSound, playSound } = await loadModule();
    await loadSound(src);
    vi.stubGlobal("AudioContext", undefined);

    await expect(playSound(src)).resolves.toBeUndefined();
    vi.unstubAllGlobals();
  });
});
