import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import ProjectPicture from "@/components/ProjectPicture/ProjectPicture";
import {
  edges,
  isTestPicture,
  readPixels,
  screenPixels,
  testPictures,
  type Colour,
} from "@/features/images/pictureTestHelpers";

const errorHandlers = vi.hoisted(() => [] as unknown[]);

vi.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, className, loading, onLoad, onError }: ComponentProps<"img">) => {
    errorHandlers.push(onError);
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...{ src, className, loading, onLoad, onError }} alt={alt} />;
  },
}));

// The test pictures come from the test server, which is not a place the site may use.
vi.mock("@/features/images/pictureAddress", async (original) => {
  const real = await original<typeof import("@/features/images/pictureAddress")>();
  return {
    ...real,
    findPictureProblem: (url: string) => (isTestPicture(url) ? null : real.findPictureProblem(url)),
  };
});

const width = 400;
const height = 300;
const background: Colour = [0, 255, 255];
const failedText = "This picture could not be loaded.";
const onSettled = vi.fn();

type PictureProps = Partial<ComponentProps<typeof ProjectPicture>> & { url: string };

/** The picture in an area of 400 × 300. */
const picture = (props: PictureProps) => (
  <div style={{ position: "relative", width, height, background: `rgb(${background})` }}>
    <ProjectPicture label="Demo" active playing onSettled={onSettled} {...props} />
  </div>
);

const box = (container: Element) => container.querySelector<HTMLElement>('[data-cy="picture"]')!;
const settled = () => vi.waitFor(() => expect(onSettled).toHaveBeenCalled());

beforeEach(() => page.viewport(800, 600));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  errorHandlers.length = 0;
});

describe("a still picture", () => {
  test.each([
    // Made smaller until it fits.
    ["wide", { left: 0, top: 37.5, width: 400, height: 225 }],
    ["tall", { left: 125, top: 0, width: 150, height: 300 }],
    // Smaller than the area: at its real size.
    ["small", { left: 152, top: 118, width: 96, height: 64 }],
  ] as const)("shows a %s picture completely and in the middle", async (name, shown) => {
    const { container } = await render(picture({ url: testPictures[name] }));
    await settled();

    const screen = await screenPixels(container.firstElementChild!);
    expect([screen.width, screen.height]).toEqual([width, height]);

    const right = shown.left + shown.width;
    const bottom = shown.top + shown.height;
    const [x, y] = [width / 2, height / 2];
    const inside = 3;

    expect(screen.at(x, shown.top + inside)).toEqual(edges.top);
    expect(screen.at(right - inside, y)).toEqual(edges.right);
    expect(screen.at(x, bottom - inside)).toEqual(edges.bottom);
    expect(screen.at(shown.left + inside, y)).toEqual(edges.left);

    // Just outside the picture is the area itself.
    if (shown.left > 0) {
      expect(screen.at(shown.left - inside, y)).toEqual(background);
      expect(screen.at(right + inside, y)).toEqual(background);
    }
    if (shown.top > 0) {
      expect(screen.at(x, shown.top - inside)).toEqual(background);
      expect(screen.at(x, bottom + inside)).toEqual(background);
    }
  });

  test("has the label as its name and says once that it is ready", async () => {
    const { container, rerender } = await render(picture({ url: testPictures.wide }));
    await expect.element(page.getByRole("img", { name: "Demo" })).toBeVisible();
    await settled();

    await rerender(
      picture({ url: testPictures.wide, label: "Other", onSettled: (s) => onSettled(s) }),
    );
    expect(onSettled.mock.calls).toEqual([["ready"]]);
    expect(box(container)).toHaveAttribute("data-status", "ready");
    expect(box(container)).not.toHaveAttribute("data-playing");
  });

  test("gives next/image the same function every time, or it would load the picture again", async () => {
    const { rerender } = await render(picture({ url: testPictures.wide }));
    await settled();
    await rerender(picture({ url: testPictures.wide, label: "Other" }));

    expect(new Set(errorHandlers).size).toBe(1);
  });

  test("is loaded but hidden while it is not the current one", async () => {
    const { container, rerender } = await render(
      picture({ url: testPictures.wide, active: false }),
    );
    await settled();

    expect(onSettled).toHaveBeenCalledWith("ready");
    await expect.element(box(container)).not.toBeVisible();

    await rerender(picture({ url: testPictures.wide }));
    await expect.element(box(container)).toBeVisible();
    expect(onSettled).toHaveBeenCalledTimes(1);
  });
});

describe("a GIF", () => {
  test("plays in an img, and stopped it is a canvas with the first image in the same place", async () => {
    const url = testPictures.gif;
    const { container, rerender } = await render(picture({ url }));
    await vi.waitFor(() =>
      expect(container.querySelector("img")?.getAttribute("alt")).toBe("Demo"),
    );
    expect(container.querySelector("canvas")).toBeNull();
    expect(box(container)).toHaveAttribute("data-playing", "true");
    expect(page.getByRole("img", { name: "Demo" }).elements()).toHaveLength(1);
    const playing = container.querySelector("img")!.getBoundingClientRect();

    await new Promise((resolve) => setTimeout(resolve, 400)); // it is on another image now
    await rerender(picture({ url, playing: false }));

    const canvas = container.querySelector("canvas")!;
    expect(container.querySelector("img")).toBeNull();
    expect(box(container)).toHaveAttribute("data-playing", "false");
    expect(page.getByRole("img", { name: "Demo" }).elements()).toEqual([canvas]);
    expect(canvas.getBoundingClientRect()).toEqual(playing);
    expect(readPixels(canvas, 320, 180)(160, 90)).toEqual([255, 0, 0]);

    // At its real size, 320 × 180, in the middle.
    const screen = await screenPixels(container.firstElementChild!);
    expect(screen.at(200, 150)).toEqual([255, 0, 0]);
    expect(screen.at(43, 150)).toEqual([255, 0, 0]);
    expect(screen.at(37, 150)).toEqual(background);
  });

  test("does not play while it is only loaded ahead", async () => {
    const { container } = await render(picture({ url: testPictures.gif, active: false }));
    await settled();

    expect(onSettled).toHaveBeenCalledWith("ready");
    expect(container.querySelector("img")).toBeNull();
    expect(box(container)).toHaveAttribute("data-playing", "false");
  });
});

describe("a picture that cannot be shown", () => {
  test.each([
    ["a still picture that does not exist", testPictures.broken],
    ["a GIF that does not exist", testPictures.brokenGif],
  ])("shows a message for %s", async (_, url) => {
    const { container } = await render(picture({ url }));

    await expect.element(page.getByText(failedText)).toBeVisible();
    expect(container.querySelectorAll("img, canvas")).toHaveLength(0);
    expect(box(container)).toHaveAttribute("data-status", "failed");
    expect(onSettled.mock.calls).toEqual([["failed"]]);
  });

  test.each(["https://example.com/a.png", "https://example.com/a.gif", "no address"])(
    "asks nothing from an address the site may not use: %s",
    async (url) => {
      const fetching = vi.spyOn(globalThis, "fetch");
      const { container } = await render(picture({ url }));

      await expect.element(page.getByText(failedText)).toBeVisible();
      expect(container.querySelectorAll("img, canvas")).toHaveLength(0);
      expect(fetching).not.toHaveBeenCalled();
      expect(onSettled.mock.calls).toEqual([["failed"]]);
      fetching.mockRestore();
    },
  );
});
