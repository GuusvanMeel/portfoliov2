import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import ProjectVersion from "@/components/ProjectVersion/ProjectVersion";
import { testPictures } from "@/features/images/pictureTestHelpers";
import { testVersion } from "@/features/projects/projectTestHelpers";
import {
  projectLayouts,
  type ProjectLayout,
  type ProjectVersion as Version,
} from "@/features/projects/types";
import { ThemeProvider } from "@/features/theme/ThemeProvider";

vi.mock("next/image", () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

// The test picture comes from the test server, which is not a place the site may use.
vi.mock("@/features/images/pictureAddress", async (original) => ({
  ...(await original<typeof import("@/features/images/pictureAddress")>()),
  findPictureProblem: () => null,
}));

const cover = { url: testPictures.wide, description: "" };
const onPictureChange = vi.fn();

// What is left of the smallest project window of the five styles, below the version tabs.
const smallest = { width: 756, height: 518 };

function show(change: Partial<Version> = {}, title = "Portfolio") {
  return render(
    <ThemeProvider initialTheme="Win7" hasThemeCookie>
      <div data-cy="place" style={{ ...smallest, font: "12px/1.5 Tahoma, sans-serif" }}>
        <ProjectVersion
          title={title}
          version={testVersion({ pictures: [cover], ...change })}
          pictureIndex={0}
          onPictureChange={onPictureChange}
        />
      </div>
    </ThemeProvider>,
  );
}

const find = (name: string) => document.querySelector<HTMLElement>(`[data-cy="${name}"]`)!;

beforeEach(() => page.viewport(1000, 700));

afterEach(() => {
  cleanup();
  onPictureChange.mockReset();
});

const large = {
  title: "A title of a project that has 40 letters",
  tags: [..."abcdefghijkl"].map((letter) => `fifteen-chars-${letter}`),
  description: "Text of a long description. ".repeat(150),
};

const allLayouts: [string, ProjectLayout, Version["pictures"]][] = [
  ...projectLayouts.map((layout): [string, ProjectLayout, Version["pictures"]] => [
    layout,
    layout,
    [cover, cover],
  ]),
  ["landscape without pictures", "landscape", []],
];

describe("ProjectVersion", () => {
  test.each(projectLayouts)("shows all details in the %s layout", async (layout) => {
    await show({ layout });

    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    for (const text of ["Next.js", "TypeScript", "3 months", "A retro desktop portfolio"]) {
      await expect.element(page.getByText(text)).toBeVisible();
    }
    await expect
      .element(page.getByRole("link", { name: "◈ View source on GitHub" }))
      .toHaveAttribute("href", "https://github.com/example/portfolio");
    await expect.element(page.getByRole("img", { name: "Portfolio" })).toBeInTheDocument();
  });

  test.each(projectLayouts)("has no buttons to change the %s layout", async (layout) => {
    await show({ layout });

    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    expect(page.getByRole("button").elements()).toHaveLength(0);
  });

  test.each([
    ["landscape", 16 / 9],
    ["block", 1],
    ["mobile", 9 / 16],
  ] as const)("gives the picture the shape of the %s layout", async (layout, shape) => {
    await show({ layout });

    const { width, height } = find("picture-area").getBoundingClientRect();
    expect(width / height).toBeCloseTo(shape, 1);
  });

  test("asks for another picture and leaves the choice to its window", async () => {
    await show({ pictures: [cover, cover, cover] });

    await page.getByRole("button", { name: "Next picture" }).click();

    expect(onPictureChange.mock.calls).toEqual([[1]]);
    await expect.element(page.getByText("1 / 3")).toBeVisible();
  });

  test.each(projectLayouts)("shows only the text without pictures in %s", async (layout) => {
    const { container } = await show({ layout, pictures: [] });

    for (const text of ["A retro desktop portfolio", "Next.js", "3 months"]) {
      await expect.element(page.getByText(text)).toBeVisible();
    }
    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    await expect.element(page.getByRole("link")).toBeVisible();
    expect(container.querySelectorAll('[data-cy^="picture"], img, button')).toHaveLength(0);
  });

  test("hides the GitHub link when there is none", async () => {
    await show({ githubLink: "" });

    await expect.element(page.getByRole("link")).not.toBeInTheDocument();
  });
});

describe("a version with more than fits", () => {
  test.each(allLayouts)("only scrolls its description: %s", async (_name, layout, pictures) => {
    const { title, ...version } = large;
    await show({ ...version, layout, pictures }, title);

    const place = find("place");
    const box = find("description");
    expect(place.scrollHeight).toBe(smallest.height);
    expect(place.scrollWidth).toBe(smallest.width);
    expect(box.scrollHeight).toBeGreaterThan(box.clientHeight);
    // Room for a few lines to read.
    expect(box.clientHeight).toBeGreaterThan(80);

    const edge = place.getBoundingClientRect();
    for (const element of place.querySelectorAll("h2, a, button, [data-cy]")) {
      if (box.contains(element) && element !== box) continue;
      const { bottom, right } = element.getBoundingClientRect();
      expect(bottom).toBeLessThanOrEqual(edge.bottom + 0.5);
      expect(right).toBeLessThanOrEqual(edge.right + 0.5);
    }
  });

  test("lets the keyboard reach a description that scrolls", async () => {
    await show({ description: large.description });

    const box = page.getByRole("group", { name: "Description" });
    await expect.element(box).toHaveAttribute("tabindex", "0");
  });

  test("does not stop at a description that fits", async () => {
    await show();

    await expect.element(page.getByText("A retro desktop portfolio")).toBeVisible();
    expect(find("description")).not.toHaveAttribute("tabindex");
    expect(find("description")).not.toHaveAttribute("role");
  });
});
