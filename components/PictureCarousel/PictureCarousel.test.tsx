import { useState, type ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import PictureCarousel from "@/components/PictureCarousel/PictureCarousel";
import { isTestPicture, testPictures } from "@/features/images/pictureTestHelpers";
import type { ProjectLayout } from "@/features/projects/types";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { themeNames, type ThemeName } from "@/features/theme/themeNames";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { useReducedMotion } from "@/hooks/useReducedMotion";

vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: vi.fn(() => false) }));

vi.mock("next/image", () => ({
  __esModule: true,
  // A picture with "slow" in its address only finishes when the test says so.
  default: ({ src, alt, className, loading, onLoad, onError }: ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...{ className, loading, onLoad, onError }}
      alt={alt}
      data-address={src as string}
      src={(src as string).includes("slow") ? undefined : src}
    />
  ),
}));

vi.mock("@/features/images/pictureAddress", async (original) => {
  const real = await original<typeof import("@/features/images/pictureAddress")>();
  return {
    ...real,
    findPictureProblem: (url: string) => (isTestPicture(url) ? null : real.findPictureProblem(url)),
  };
});

const { wide, tall, small, gif, broken } = testPictures;
const slow = (number: number) => `${globalThis.location.origin}/slow-${number}.png`;
const onIndexChange = vi.fn<(index: number) => void>();

type Options = { layout?: ProjectLayout; start?: number; theme?: ThemeName };

function Harness({
  urls,
  layout = "block",
  start = 0,
}: Options & { urls: (string | [string, string])[] }) {
  const [index, setIndex] = useState(start);
  const { definition } = useThemeDefinition();

  return (
    <div
      style={{ width: 400 }}
      data-button={definition.controls.button}
      data-bar={definition.project.pictureBar}
    >
      <PictureCarousel
        title="Portfolio"
        pictures={urls.map((url) =>
          typeof url === "string" ? { url, description: "" } : { url: url[0], description: url[1] },
        )}
        layout={layout}
        index={index}
        onIndexChange={(next) => {
          onIndexChange(next);
          setIndex(next);
        }}
      />
      <p data-cy="below">Below</p>
    </div>
  );
}

const show = (urls: (string | [string, string])[], { theme = "WinXP", ...options }: Options = {}) =>
  render(
    <ThemeProvider initialTheme={theme} hasThemeCookie>
      <Harness urls={urls} {...options} />
    </ThemeProvider>,
  );

const part = (name: string) => document.querySelector<HTMLElement>(`[data-cy="${name}"]`);
const current = () =>
  document.querySelector<HTMLElement>('[data-cy="picture"][data-active="true"]')!;
const onPage = () => document.querySelectorAll('[data-cy="picture"]').length;
const previous = page.getByRole("button", { name: "Previous picture" });
const next = page.getByRole("button", { name: "Next picture" });
const position = () => part("picture-position")?.textContent;
const announcement = () => part("picture-announcement")!.textContent;
const status = (value: string) =>
  vi.waitFor(() => expect(current()).toHaveAttribute("data-status", value));
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const slowPicture = (number: number) => document.querySelector(`[data-address="${slow(number)}"]`);
const finish = async (number: number, event: "load" | "error" = "load") => {
  slowPicture(number)!.dispatchEvent(new Event(event));
  await pause(20);
};

beforeEach(() => page.viewport(800, 800));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.mocked(useReducedMotion).mockReturnValue(false);
});

describe("browsing", () => {
  test("one picture has no controls", async () => {
    await show([wide]);
    await status("ready");

    expect(page.getByRole("button").elements()).toHaveLength(0);
    expect(part("picture-bar")).toBeNull();
    expect(onPage()).toBe(1);
  });

  test("starts at the first and wraps around in both directions", async () => {
    await show([wide, tall, small]);
    expect(position()).toBe("1 / 3");

    await userEvent.click(previous);
    expect(position()).toBe("3 / 3");
    await userEvent.click(next);
    expect(position()).toBe("1 / 3");
    await userEvent.click(next);
    expect(position()).toBe("2 / 3");
    expect(onIndexChange.mock.calls).toEqual([[2], [0], [1]]);
  });

  test.each([
    ["{Enter}", 1],
    [" ", 1],
    ["{ArrowRight}", 1],
    ["{ArrowLeft}", 2],
  ])(
    "the key %s on the next button changes the picture once and keeps the focus",
    async (key, to) => {
      await show([wide, tall, small]);
      (next.element() as HTMLElement).focus();

      await userEvent.keyboard(key);

      expect(onIndexChange.mock.calls).toEqual([[to]]);
      expect(document.activeElement).toBe(next.element());
    },
  );

  test("the arrow keys work on the previous button too, and nowhere else", async () => {
    await show([gif, tall, small]);
    await status("ready");
    await userEvent.keyboard("{ArrowRight}");
    (page.getByRole("button", { name: "Stop GIF" }).element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onIndexChange).not.toHaveBeenCalled();

    (previous.element() as HTMLElement).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onIndexChange.mock.calls).toEqual([[1]]);
  });

  test("never moves on by itself", async () => {
    await show([gif, tall]);
    await status("ready");
    await pause(1500); // longer than the whole GIF

    expect(onIndexChange).not.toHaveBeenCalled();
    expect(position()).toBe("1 / 2");
  });

  test("reaches all of twenty pictures, and the bar keeps its size", async () => {
    await show(Array.from({ length: 20 }, () => small));
    const places = () =>
      ["picture-bar", "picture-previous", "picture-next"].map((name) =>
        JSON.stringify(part(name)!.getBoundingClientRect()),
      );
    const before = places();

    for (let index = 2; index <= 20; index += 1) {
      await userEvent.click(next);
      expect(position()).toBe(`${index} / 20`);
    }
    expect(places()).toEqual(before);
  });
});

describe("loading", () => {
  test("loads the next picture only when the current one is there, and never more", async () => {
    await show([slow(1), slow(2), slow(3)]);
    expect(onPage()).toBe(1);

    await finish(1);
    expect(onPage()).toBe(2);
    expect(slowPicture(2)!.closest('[data-cy="picture"]')).toHaveAttribute("data-active", "false");

    await finish(2);
    expect(onPage()).toBe(2);
    expect(slowPicture(3)).toBeNull();

    await userEvent.click(next);
    expect(current()).toHaveAttribute("data-status", "ready");
    expect(onPage()).toBe(2);
    expect(slowPicture(3)).not.toBeNull();
  });

  test("also loads the next picture when the current one fails", async () => {
    await show([slow(1), slow(2), slow(3)]);
    await finish(1, "error");

    expect(current()).toHaveAttribute("data-status", "failed");
    expect(slowPicture(2)).not.toBeNull();
  });

  test("ends at the right picture after fast clicks, also when an earlier one finishes later", async () => {
    await show([slow(1), slow(2), slow(3), slow(4)]);
    const early = slowPicture(1)!;

    await userEvent.click(next);
    await userEvent.click(next);
    early.dispatchEvent(new Event("load"));
    await pause(20);

    expect(position()).toBe("3 / 4");
    expect(current().contains(slowPicture(3))).toBe(true);
    expect(current()).toHaveAttribute("data-status", "loading");
    expect(onPage()).toBe(1);
  });

  test("does not show the previous picture with a new position while waiting", async () => {
    await show([wide, slow(2), slow(3)]);
    await status("ready");
    const before = JSON.stringify(part("picture-area")!.getBoundingClientRect());

    await userEvent.click(next);

    expect(position()).toBe("2 / 3");
    expect(document.querySelector(`[data-address="${wide}"]`)).toBeNull();
    expect(JSON.stringify(part("picture-area")!.getBoundingClientRect())).toBe(before);
  });

  test("with two pictures both stay ready while going back and forth", async () => {
    await show([gif, tall]);
    await status("ready");
    await vi.waitFor(() =>
      expect(document.querySelectorAll('[data-status="ready"]')).toHaveLength(2),
    );

    await userEvent.click(next);
    await userEvent.click(next);

    expect(position()).toBe("1 / 2");
    await expect.element(page.getByRole("button", { name: "Stop GIF" })).toBeVisible();
    expect(onPage()).toBe(2);
  });
});

describe("places", () => {
  test.each(["landscape", "block", "mobile"] as const)(
    "nothing moves for pictures of different shapes in %s",
    async (layout) => {
      await show([wide, tall, small, gif, broken], { layout });
      const places = () =>
        ["picture-area", "picture-bar", "picture-previous", "picture-next", "below"].map((name) =>
          JSON.stringify(part(name)!.getBoundingClientRect()),
        );
      const before = places();

      for (const result of ["ready", "ready", "ready", "ready", "failed"]) {
        await status(result);
        expect(places()).toEqual(before);
        await userEvent.click(next);
      }
    },
  );

  test.each(themeNames)("the controls have the look of %s", async (theme) => {
    const { container } = await show([gif, tall], { theme });
    await status("ready");
    const look = container.querySelector<HTMLElement>("[data-button]")!.dataset;

    expect(part("picture-bar")!.className).toContain(look.bar);
    for (const name of ["picture-previous", "picture-next", "gif-toggle"]) {
      expect(part(name)!.className, name).toContain(look.button);
    }
  });
});

describe("texts for screen readers", () => {
  test("uses the description, or else the title with the position", async () => {
    await show([[wide, "The start page"], tall]);

    await expect.element(page.getByRole("group", { name: "Pictures of Portfolio" })).toBeVisible();
    await expect.element(page.getByRole("img", { name: "The start page" })).toBeVisible();
    expect(announcement()).toBe("");

    await userEvent.click(next);
    await expect
      .element(page.getByRole("img", { name: "Portfolio, picture 2 of 2" }))
      .toBeVisible();
    expect(announcement()).toBe("Portfolio, picture 2 of 2");

    await userEvent.click(next);
    expect(announcement()).toBe("Picture 1 of 2: The start page");
  });

  test("the only picture is named after the project", async () => {
    await show([wide]);

    await expect.element(page.getByRole("img", { name: "Portfolio", exact: true })).toBeVisible();
    expect(announcement()).toBe("");
  });

  test("a picture that failed ahead shows and says nothing until it is current", async () => {
    await show([wide, [broken, "The admin panel"], tall]);
    await vi.waitFor(() => expect(document.querySelector('[data-status="failed"]')).not.toBeNull());
    await expect.element(page.getByText("This picture could not be loaded.")).not.toBeVisible();
    expect(announcement()).toBe("");

    await userEvent.click(next);
    expect(current().textContent).toBe("This picture could not be loaded.");
    expect(announcement()).toBe(
      "Picture 2 of 3: The admin panel. This picture could not be loaded.",
    );

    await userEvent.click(next);
    await status("ready");
    expect(position()).toBe("3 / 3");
  });
});

describe("GIFs", () => {
  const stop = page.getByRole("button", { name: "Stop GIF" });
  const play = page.getByRole("button", { name: "Play GIF" });
  const isPlaying = () => current().dataset.playing;

  test("a single GIF only has the play/stop button", async () => {
    await show([gif]);
    await status("ready");

    expect(page.getByRole("button").elements()).toEqual([stop.element()]);
    await userEvent.click(stop);
    expect(isPlaying()).toBe("false");
    await userEvent.click(play);
    expect(isPlaying()).toBe("true");
  });

  test("only a GIF that is ready has the button", async () => {
    await show([wide, gif]);
    await status("ready");
    expect(part("gif-toggle")).toBeNull();

    await userEvent.click(next);
    await expect.element(stop).toBeVisible();
  });

  test("a GIF that failed has no button", async () => {
    await show([testPictures.brokenGif, wide]);
    await status("failed");

    expect(part("gif-toggle")).toBeNull();
  });

  test.each([
    [false, "true"],
    [true, "false"],
  ])(
    "with less motion %s it starts with playing %s, also after going away and back",
    async (less, starts) => {
      vi.mocked(useReducedMotion).mockReturnValue(less);
      await show([gif, wide]);
      await status("ready");
      expect(isPlaying()).toBe(starts);

      await userEvent.click(page.getByRole("button", { name: /GIF/ }));
      expect(isPlaying()).not.toBe(starts);

      await userEvent.click(next);
      await userEvent.click(next);
      expect(isPlaying()).toBe(starts);
    },
  );

  test("keeps the focus on the button", async () => {
    await show([gif, wide]);
    await status("ready");
    (stop.element() as HTMLElement).focus();

    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(play.element());
    await userEvent.keyboard(" ");
    expect(document.activeElement).toBe(stop.element());
  });
});
