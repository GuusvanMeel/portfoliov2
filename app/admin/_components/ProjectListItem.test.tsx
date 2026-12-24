import { afterEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

import ProjectListItem from "@/app/admin/_components/ProjectListItem";
import { deleteProject, updateProjectVisibility } from "@/features/projects/actions";
import type { Project } from "@/features/projects/types";

vi.mock("@/features/projects/actions", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
  updateProjectVisibility: vi.fn(),
}));

vi.mock("@/app/admin/_components/ProjectFormDialog", () => ({
  default: ({
    project,
    onSaved,
    onClose,
  }: {
    project: Project | null;
    onSaved: (project: Project) => void;
    onClose: () => void;
  }) => (
    <div data-testid="edit-project-form">
      <p>{project ? "Edit project form" : "Create project form"}</p>

      <button
        type="button"
        onClick={() =>
          onSaved({
            id: project?.id ?? 2,
            title: project?.title ?? "Created project",
            description: project?.description ?? "Created description",
            tags: project?.tags ?? ["created"],
            duration: project?.duration ?? "1 week",
            layout: project?.layout ?? "landscape",
            pictures: project?.pictures ?? [],
            githubLink: project?.githubLink ?? "",
            isVisible: project?.isVisible ?? true,
            desktopIconSrc: project?.desktopIconSrc ?? "",
          } as Project)
        }
      >
        Mock save
      </button>

      <button type="button" onClick={onClose}>
        Mock close
      </button>
    </div>
  ),
}));

const mockProject: Project = {
  id: 1,
  title: "Test project",
  description: "This is a test project",
  tags: ["nextjs", "supabase", "testing"],
  duration: "2 weeks",
  layout: "landscape",
  pictures: [{ url: "/test-image.png", description: "" }],
  githubLink: "https://github.com/test/project",
  isVisible: true,
  updatedAt: "2026-06-17T00:00:00.000Z",
  desktopIconSrc: "NextEpisodeIcon.png",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("ProjectListItem", () => {
  test("renders project information in list view", async () => {
    render(<ProjectListItem project={mockProject} />);

    await expect.element(page.getByRole("heading", { name: "Test project" })).toBeVisible();
    await expect.element(page.getByText("This is a test project")).toBeVisible();
    await expect.element(page.getByText("nextjs, supabase, testing")).toBeVisible();
    await expect.element(page.getByText("Visible")).toBeVisible();
    await expect.element(page.getByTitle("Open GitHub repo")).toBeVisible();
    await expect.element(page.getByAltText("Project preview")).toBeVisible();
  });

  test("renders project information in grid view", async () => {
    render(<ProjectListItem project={mockProject} view="grid" />);

    await expect.element(page.getByRole("heading", { name: "Test project" })).toBeVisible();
    await expect.element(page.getByText("This is a test project")).toBeVisible();
    await expect.element(page.getByText("nextjs")).toBeVisible();
    await expect.element(page.getByText("supabase")).toBeVisible();
    await expect.element(page.getByText("testing")).toBeVisible();
  });

  test("does not show GitHub button when githubLink is missing", async () => {
    render(
      <ProjectListItem
        project={{
          ...mockProject,
          githubLink: "",
        }}
      />,
    );

    await expect.element(page.getByRole("heading", { name: "Test project" })).toBeVisible();
    await expect.element(page.getByTitle("Open GitHub repo")).not.toBeInTheDocument();
  });

  test("toggles project visibility", async () => {
    vi.mocked(updateProjectVisibility).mockResolvedValue(undefined);

    render(<ProjectListItem project={mockProject} />);

    await expect.element(page.getByText("Visible")).toBeVisible();

    await page.getByTitle("Hide").click();

    expect(updateProjectVisibility).toHaveBeenCalledWith(1, false);
    await expect.element(page.getByText("Hidden")).toBeVisible();
    await expect.element(page.getByTitle("Show")).toBeVisible();
  });

  test("does not delete project when confirm is cancelled", async () => {
    vi.spyOn(globalThis, "confirm").mockReturnValue(false);

    render(<ProjectListItem project={mockProject} />);

    await page.getByTitle("Delete").click();

    expect(deleteProject).not.toHaveBeenCalled();
    await expect.element(page.getByRole("heading", { name: "Test project" })).toBeVisible();
  });

  test("deletes project when confirm is accepted", async () => {
    vi.spyOn(globalThis, "confirm").mockReturnValue(true);
    vi.mocked(deleteProject).mockResolvedValue(undefined);

    render(<ProjectListItem project={mockProject} />);

    await page.getByTitle("Delete").click();

    expect(deleteProject).toHaveBeenCalledWith(1);
    await expect
      .element(page.getByRole("header", { name: "Test project" }))
      .not.toBeInTheDocument();
  });

  test("opens and closes the edit form", async () => {
    render(<ProjectListItem project={mockProject} />);

    await page.getByTitle("Edit").click();

    await expect.element(page.getByTestId("edit-project-form")).toBeVisible();
    await expect.element(page.getByText("Edit project form")).toBeVisible();

    await page.getByText("Mock close").click();

    await expect.element(page.getByTestId("edit-project-form")).not.toBeInTheDocument();
  });

  test.each(["list", "grid"] as const)(
    "shows the first picture as the cover in %s",
    async (view) => {
      const pictures = ["/cover.png", "/second.png"].map((url) => ({ url, description: "" }));
      render(<ProjectListItem project={{ ...mockProject, pictures }} view={view} />);

      await expect
        .element(page.getByAltText("Project preview"))
        .toHaveAttribute("src", "/cover.png");
    },
  );

  test("shows fallback image when there are no pictures", async () => {
    render(
      <ProjectListItem
        project={{
          ...mockProject,
          pictures: [],
        }}
      />,
    );

    await expect.element(page.getByAltText("Project preview")).not.toBeInTheDocument();
  });
});
