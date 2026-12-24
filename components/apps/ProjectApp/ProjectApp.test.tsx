import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import ProjectApp from "@/components/apps/ProjectApp/ProjectApp";
import { testPictures } from "@/features/images/pictureTestHelpers";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import { projectLayouts, type DisplayProject } from "@/features/projects/types";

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

const project: DisplayProject = {
  id: 1,
  title: "Portfolio",
  description: "A retro desktop portfolio",
  tags: ["Next.js", "TypeScript"],
  duration: "3 months",
  layout: "landscape",
  pictures: [{ url: testPictures.wide, description: "" }],
  githubLink: "https://github.com/example/portfolio",
  desktopIconSrc: "icon.png",
};

const onPictureChange = vi.fn();

function renderProject(overrides: Partial<DisplayProject> = {}) {
  return render(
    <ThemeProvider initialTheme="WinXP" hasThemeCookie>
      <ProjectApp
        project={{ ...project, ...overrides }}
        pictureIndex={0}
        onPictureChange={onPictureChange}
      />
    </ThemeProvider>,
  );
}

// Wide enough for a project window.
beforeEach(() => page.viewport(1000, 700));

afterEach(() => {
  cleanup();
});

describe("ProjectApp", () => {
  test.each(projectLayouts)("opens in the %s layout with all details", async (layout) => {
    const { container } = await renderProject({ layout });

    expect(container.querySelector('[data-cy="project"]')).toHaveAttribute("data-layout", layout);
    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    await expect.element(page.getByText("Next.js")).toBeVisible();
    await expect.element(page.getByText("TypeScript")).toBeVisible();
    await expect.element(page.getByText("3 months")).toBeVisible();
    await expect.element(page.getByText("A retro desktop portfolio")).toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "◈ View source on GitHub" }))
      .toHaveAttribute("href", "https://github.com/example/portfolio");
    await expect.element(page.getByRole("img", { name: "Portfolio" })).toBeInTheDocument();
  });

  test.each(projectLayouts)("has no buttons to change the %s layout", async (layout) => {
    await renderProject({ layout });

    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    expect(page.getByRole("button").elements()).toHaveLength(0);
  });

  test.each([
    ["landscape", 16 / 9],
    ["block", 1],
    ["mobile", 9 / 16],
  ] as const)("gives the picture the shape of the %s layout", async (layout, shape) => {
    const { container } = await renderProject({ layout });

    const { width, height } = container
      .querySelector('[data-cy="picture-area"]')!
      .getBoundingClientRect();
    expect(width / height).toBeCloseTo(shape, 1);
  });

  test("asks for another picture and leaves the choice to its window", async () => {
    const [cover] = project.pictures;
    await renderProject({ pictures: [cover, cover, cover] });

    await page.getByRole("button", { name: "Next picture" }).click();

    expect(onPictureChange.mock.calls).toEqual([[1]]);
    await expect.element(page.getByText("1 / 3")).toBeVisible();
  });

  test.each(projectLayouts)("shows only the text without pictures in %s", async (layout) => {
    const { container } = await renderProject({ layout, pictures: [] });

    for (const text of ["A retro desktop portfolio", "Next.js", "3 months"]) {
      await expect.element(page.getByText(text)).toBeVisible();
    }
    await expect.element(page.getByRole("heading", { name: "Portfolio" })).toBeVisible();
    await expect.element(page.getByRole("link")).toBeVisible();
    expect(container.querySelector('[data-cy="project"]')).toHaveAttribute("data-layout", layout);
    expect(container.querySelectorAll('[data-cy^="picture"], img, button')).toHaveLength(0);
  });

  test("hides the GitHub link when there is none", async () => {
    await renderProject({ githubLink: "" });

    await expect.element(page.getByRole("link")).not.toBeInTheDocument();
  });
});
