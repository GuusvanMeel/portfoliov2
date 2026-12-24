import { useState, type ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import ProjectApp from "@/components/apps/ProjectApp/ProjectApp";
import { testPictures } from "@/features/images/pictureTestHelpers";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { ProjectVersion } from "@/features/projects/types";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

vi.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, className, onLoad, onError }: ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...{ src, alt, className, onLoad, onError }} />
  ),
}));

vi.mock("@/features/images/pictureAddress", async (original) => ({
  ...(await original<typeof import("@/features/images/pictureAddress")>()),
  findPictureProblem: () => null,
}));

const { wide, tall, small, gif } = testPictures;
const picture = (url: string) => ({ url, description: "" });

const v3 = testVersion({
  name: "v3",
  description: "Third text. ".repeat(600),
  layout: "block",
  pictures: [picture(wide), picture(small)],
});
const v2 = testVersion({ name: "v2", description: "Second text", pictures: [] });
const v1 = testVersion({
  name: "v1",
  description: "First text",
  layout: "mobile",
  pictures: [picture(tall), picture(wide)],
});

const onVersionChange = vi.fn<(index: number) => void>();

/** Remembers the choice, as a window does. */
function Harness({ versions }: Readonly<{ versions: ProjectVersion[] }>) {
  const [shown, setShown] = useState({ version: 0, picture: 0 });

  return (
    <div style={{ width: 756, height: 545, font: "12px/1.5 Tahoma, sans-serif" }}>
      <ProjectApp
        project={testProject({ versions })}
        versionIndex={shown.version}
        onVersionChange={(version) => {
          onVersionChange(version);
          setShown({ version, picture: 0 });
        }}
        pictureIndex={shown.picture}
        onPictureChange={(index) => setShown({ ...shown, picture: index })}
      />
    </div>
  );
}

const show = (versions = [v3, v2, v1]) =>
  render(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <Harness versions={versions} />
    </ThemeProvider>,
  );

const find = (name: string) => document.querySelector<HTMLElement>(`[data-cy="${name}"]`)!;
const tab = (name: string) => page.getByRole("tab", { name });
const addresses = () => [...document.querySelectorAll("img")].map((image) => image.src);

beforeEach(() => page.viewport(1000, 700));

afterEach(() => {
  cleanup();
  onVersionChange.mockReset();
});

describe("a project with one version", () => {
  test("has no tabs, and no empty space for them", async () => {
    await show([v2]);

    await expect.element(page.getByText("Second text")).toBeVisible();
    expect(page.getByRole("tab").elements()).toHaveLength(0);
    expect(find("version-row")).toBeNull();

    const top = find("project").getBoundingClientRect().top;
    const heading = page.getByRole("heading").element().getBoundingClientRect();
    expect(heading.top).toBe(top);
  });
});

describe("a project with more versions", () => {
  test("opens with the newest, on the left", async () => {
    await show();

    expect(
      page
        .getByRole("tab")
        .elements()
        .map(({ textContent }) => textContent),
    ).toEqual(["v3", "v2", "v1"]);
    await expect.element(tab("v3")).toHaveAttribute("aria-selected", "true");
    await expect
      .element(page.getByRole("tablist", { name: "Versions of Portfolio" }))
      .toBeVisible();
    expect(find("project")).toHaveAttribute("data-layout", "block");
    expect(find("description").textContent).toContain("Third text.");
  });

  test("shows the version that is chosen", async () => {
    await show();

    await tab("v2").click();
    expect(onVersionChange.mock.calls).toEqual([[1]]);
    expect(find("project")).toHaveAttribute("data-layout", "landscape");
    expect(find("description").textContent).toBe("Second text");
    expect(find("picture-area")).toBeNull();

    await tab("v1").click();
    expect(find("project")).toHaveAttribute("data-layout", "mobile");
    expect(find("description").textContent).toBe("First text");
  });

  test("starts at the top of the description, also a version that was shown before", async () => {
    await show();
    find("description").scrollTop = 200;
    expect(find("description").scrollTop).toBe(200);

    await tab("v1").click();
    await tab("v3").click();

    expect(find("description").textContent).toContain("Third text.");
    expect(find("description").scrollTop).toBe(0);
  });

  test("only has pictures of the chosen version on the page", async () => {
    await show();
    await expect.poll(addresses).toEqual([wide, small]);

    // Passing the other versions loads nothing.
    await tab("v3").click();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect.element(tab("v1")).toHaveFocus();
    expect(addresses()).toEqual([wide, small]);

    await userEvent.keyboard("{Enter}");
    await expect.poll(addresses).toEqual([tall, wide]);
  });

  test("a picture that loads late does not come back in another version", async () => {
    await show();
    const late = document.querySelector("img")!;

    await tab("v1").click();
    late.dispatchEvent(new Event("load"));

    await expect.poll(addresses).toEqual([tall, wide]);
  });

  test("a GIF starts again when its version is chosen again", async () => {
    await show([{ ...v3, pictures: [picture(gif)] }, v1]);

    await page.getByRole("button", { name: "Stop GIF" }).click();
    await expect.element(page.getByRole("button", { name: "Play GIF" })).toBeVisible();

    await tab("v1").click();
    await tab("v3").click();
    await expect.element(page.getByRole("button", { name: "Stop GIF" })).toBeVisible();
  });
});
