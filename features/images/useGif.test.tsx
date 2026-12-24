import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, renderHook } from "vitest-browser-react";
import { readPixels, testPictures } from "@/features/images/pictureTestHelpers";
import { useGif } from "@/features/images/useGif";

const red = [255, 0, 0];

function renderGif(url: string, playing: boolean) {
  return renderHook(
    (props?: { url: string; playing: boolean }) => useGif(props!.url, props!.playing),
    {
      initialProps: { url, playing },
    },
  );
}

async function firstPixel(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return readPixels(image, 1, 1)(0, 0);
}

beforeEach(() => {
  vi.spyOn(globalThis, "fetch");
  vi.spyOn(URL, "createObjectURL");
  vi.spyOn(URL, "revokeObjectURL");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("useGif", () => {
  test("downloads the file once and gives a new address for every start", async () => {
    const url = testPictures.gif;
    const { result, rerender } = await renderGif(url, true);
    expect(result.current.status).toBe("loading");

    await vi.waitFor(() => expect(result.current.playUrl).toBeTruthy());
    const firstStart = result.current.playUrl!;
    expect(result.current.status).toBe("ready");
    expect(await firstPixel(firstStart)).toEqual(red);

    await rerender({ url, playing: false });
    expect(result.current.playUrl).toBeNull();

    await rerender({ url, playing: true });
    await vi.waitFor(() => expect(result.current.playUrl).toBeTruthy());
    expect(result.current.playUrl).not.toBe(firstStart);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test("the still is the first image, also while the GIF is somewhere else", async () => {
    const { result } = await renderGif(testPictures.gif, false);
    await vi.waitFor(() => expect(result.current.still).toBeTruthy());

    const still = result.current.still!;
    document.body.append(still); // on the screen it plays, a new frame every 250 ms
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(readPixels(still, still.naturalWidth, still.naturalHeight)(10, 10)).toEqual(red);
    expect([still.naturalWidth, still.naturalHeight]).toEqual([320, 180]);
    still.remove();
  });

  test("does not play while it is only loaded", async () => {
    const { result } = await renderGif(testPictures.gif, false);
    await vi.waitFor(() => expect(result.current.status).toBe("ready"));

    expect(result.current.playUrl).toBeNull();
  });

  test.each([
    ["the download fails", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["the address does not exist", async () => new Response("", { status: 404 })],
    ["the file is not a picture", async () => new Response("<html></html>")],
  ])("reports a failure when %s", async (_, answer) => {
    vi.mocked(fetch).mockImplementation(answer);
    const { result } = await renderGif(testPictures.gif, true);

    await vi.waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current).toMatchObject({ playUrl: null, still: null });
  });

  test("cancels its download when it leaves the page", async () => {
    let signal: AbortSignal | null | undefined;
    vi.mocked(fetch).mockImplementation((_, options) => {
      signal = options?.signal;
      return new Promise(() => {});
    });
    const { unmount } = await renderGif(testPictures.gif, true);
    expect(signal?.aborted).toBe(false);

    await unmount();
    expect(signal?.aborted).toBe(true);
  });

  test("releases every address it made", async () => {
    const { result, unmount } = await renderGif(testPictures.gif, true);
    await vi.waitFor(() => expect(result.current.playUrl).toBeTruthy());
    await unmount();

    const made = vi.mocked(URL.createObjectURL).mock.results.map(({ value }) => value);
    const released = vi.mocked(URL.revokeObjectURL).mock.calls.map(([url]) => url);
    expect(made).toHaveLength(2);
    expect(released.toSorted()).toEqual(made.toSorted());
  });
});
