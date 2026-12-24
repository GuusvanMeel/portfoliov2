import { afterEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

import ProjectFormDialog from "@/app/admin/_components/ProjectFormDialog";
import { createProject, updateProject } from "@/features/projects/actions";
import type { Project } from "@/features/projects/types";

vi.mock("@/features/projects/actions", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

const project: Project = {
  id: 1,
  title: "Test project",
  description: "This is a test project",
  tags: ["nextjs", "testing"],
  duration: "2 weeks",
  layout: "block",
  pictures: [],
  githubLink: "",
  isVisible: true,
  updatedAt: "2026-06-17T00:00:00.000Z",
  desktopIconSrc: "",
};

const layoutChoice = page.getByLabelText("Layout");
const saveButton = page.getByRole("button", { name: "Save Changes" });

function renderForm(edited: Project | null) {
  const onSaved = vi.fn();
  render(<ProjectFormDialog project={edited} onSaved={onSaved} onClose={vi.fn()} />);
  return { onSaved };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("ProjectFormDialog layout", () => {
  test("offers the three layouts and starts a new project in landscape", async () => {
    renderForm(null);

    await expect.element(layoutChoice).toHaveValue("landscape");
    const options = layoutChoice.element().querySelectorAll("option");
    expect([...options].map((option) => option.value)).toEqual(["landscape", "block", "mobile"]);
  });

  test("shows the saved layout of a project", async () => {
    renderForm(project);

    await expect.element(layoutChoice).toHaveValue("block");
  });

  test("saves the chosen layout of an existing project", async () => {
    const saved = { ...project, layout: "mobile" as const };
    vi.mocked(updateProject).mockResolvedValue(saved);
    const { onSaved } = renderForm(project);

    await layoutChoice.selectOptions("mobile");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    expect(updateProject).toHaveBeenCalledWith(1, expect.objectContaining({ layout: "mobile" }));
  });

  test("creates a project in landscape when nothing is chosen", async () => {
    vi.mocked(createProject).mockResolvedValue(project);
    const { onSaved } = renderForm(null);

    await page.getByLabelText("Title").fill("New project");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(createProject).toHaveBeenCalledWith(expect.objectContaining({ layout: "landscape" }));
  });

  test("keeps the chosen layout and the typed text after a failed save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValue(new Error("no connection"));
    renderForm(project);

    await page.getByLabelText("Title").fill("Typed title");
    await layoutChoice.selectOptions("mobile");
    await saveButton.click();

    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(page.getByLabelText("Title")).toHaveValue("Typed title");
    await expect.element(layoutChoice).toHaveValue("mobile");
  });
});
