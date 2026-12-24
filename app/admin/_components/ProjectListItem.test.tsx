import { afterEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

import ProjectListItem from "@/app/admin/_components/ProjectListItem";
import { deleteProject, updateProjectVisibility } from "@/features/projects/actions";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { Project, ProjectVersion } from "@/features/projects/types";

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

      <button type="button" onClick={() => onSaved(project ?? testProject())}>
        Mock save
      </button>

      <button type="button" onClick={onClose}>
        Mock close
      </button>
    </div>
  ),
}));

const newest = testVersion({
  name: "v2",
  description: "This is a test project",
  tags: ["nextjs", "supabase", "testing"],
  pictures: [{ url: "/test-image.png", description: "" }],
  githubLink: "https://github.com/test/project",
});

const older = testVersion({
  name: "v1",
  description: "Older text",
  tags: ["older-tag"],
  pictures: [{ url: "/older.png", description: "" }],
  githubLink: "https://github.com/test/older",
});

const projectWith = (...versions: ProjectVersion[]) =>
  testProject({ id: 1, title: "Test project", versions });

const mockProject = projectWith(newest);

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
    render(<ProjectListItem project={projectWith({ ...newest, githubLink: "" })} />);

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
      render(<ProjectListItem project={projectWith({ ...newest, pictures }, older)} view={view} />);

      await expect
        .element(page.getByAltText("Project preview"))
        .toHaveAttribute("src", "/cover.png");
    },
  );

  test("shows the neutral symbol when the newest version has no pictures, also when an older one has", async () => {
    render(<ProjectListItem project={projectWith({ ...newest, pictures: [] }, older)} />);

    await expect.element(page.getByAltText("Project preview")).not.toBeInTheDocument();
  });

  describe.each(["list", "grid"] as const)("versions in %s view", (view) => {
    test("says how many there are, and shows the newest", async () => {
      await render(
        <ProjectListItem
          project={projectWith(newest, older, { ...older, name: "v0" })}
          view={view}
        />,
      );

      await expect.element(page.getByText("3 versions")).toBeVisible();
      await expect.element(page.getByText("This is a test project")).toBeVisible();
      await expect.element(page.getByText("Older text")).not.toBeInTheDocument();
      await expect.element(page.getByText("older-tag")).not.toBeInTheDocument();
      await expect
        .element(page.getByTitle("Open GitHub repo"))
        .toHaveAttribute("href", newest.githubLink);
    });

    test("says nothing about versions when there is one", async () => {
      const { container } = await render(<ProjectListItem project={mockProject} view={view} />);

      await expect.element(page.getByRole("heading", { name: "Test project" })).toBeVisible();
      expect(container.querySelector('[data-cy="version-count"]')).toBeNull();
    });
  });
});
