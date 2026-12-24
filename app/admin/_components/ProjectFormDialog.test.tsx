import type { ComponentProps } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

import ProjectFormDialog from "@/app/admin/_components/ProjectFormDialog";
import { createProject, updateProject } from "@/features/projects/actions";
import type { Project, ProjectPicture } from "@/features/projects/types";

vi.mock("@/features/projects/actions", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

vi.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, onError }: ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img data-cy="picture-preview" data-address={src as string} alt={alt} onError={onError} />
  ),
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

async function renderForm(edited: Project | null) {
  const onSaved = vi.fn();
  const onClose = vi.fn();
  await render(<ProjectFormDialog project={edited} onSaved={onSaved} onClose={onClose} />);
  return { onSaved, onClose };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("ProjectFormDialog layout", () => {
  test("offers the three layouts and starts a new project in landscape", async () => {
    await renderForm(null);

    await expect.element(layoutChoice).toHaveValue("landscape");
    const options = layoutChoice.element().querySelectorAll("option");
    expect([...options].map((option) => option.value)).toEqual(["landscape", "block", "mobile"]);
  });

  test("shows the saved layout of a project", async () => {
    await renderForm(project);

    await expect.element(layoutChoice).toHaveValue("block");
  });

  test("saves the chosen layout of an existing project", async () => {
    const saved = { ...project, layout: "mobile" as const };
    vi.mocked(updateProject).mockResolvedValue(saved);
    const { onSaved } = await renderForm(project);

    await layoutChoice.selectOptions("mobile");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    expect(updateProject).toHaveBeenCalledWith(1, expect.objectContaining({ layout: "mobile" }));
  });

  test("creates a project in landscape when nothing is chosen", async () => {
    vi.mocked(createProject).mockResolvedValue(project);
    const { onSaved } = await renderForm(null);

    await page.getByLabelText("Title").fill("New project");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(createProject).toHaveBeenCalledWith(expect.objectContaining({ layout: "landscape" }));
  });

  test("keeps the chosen layout and the typed text after a failed save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValue(new Error("no connection"));
    await renderForm(project);

    await page.getByLabelText("Title").fill("Typed title");
    await layoutChoice.selectOptions("mobile");
    await saveButton.click();

    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(page.getByLabelText("Title")).toHaveValue("Typed title");
    await expect.element(layoutChoice).toHaveValue("mobile");
  });
});

const address = (name: string) => `https://res.cloudinary.com/demo/${name}`;
const withPictures = (...names: string[]): Project => ({
  ...project,
  pictures: names.map((name) => ({ url: address(name), description: `About ${name}` })),
});

const button = (name: string) => page.getByRole("button", { name, exact: true });
const addressOf = (position: number) => page.getByLabelText(`Address of picture ${position}`);
const addresses = () =>
  [...document.querySelectorAll<HTMLInputElement>('[data-cy="picture-url"]')].map(({ value }) =>
    value.split("/").at(-1),
  );
const focused = () => document.activeElement?.getAttribute("aria-label") ?? "";

/** Uses a button as the mouse or the keyboard does. */
async function use(name: string, how: "mouse" | "keyboard") {
  if (how === "mouse") return button(name).click();
  (button(name).element() as HTMLElement).focus();
  return userEvent.keyboard("{Enter}");
}

describe("ProjectFormDialog pictures", () => {
  test("shows every picture with its address, description and preview, also a GIF", async () => {
    await renderForm(withPictures("one.png", "two.gif"));

    await expect.element(addressOf(1)).toHaveValue(address("one.png"));
    await expect.element(addressOf(2)).toHaveValue(address("two.gif"));
    await expect
      .element(page.getByLabelText("Description of picture 2 for screen readers (optional)"))
      .toHaveValue("About two.gif");
    await expect
      .element(page.getByAltText("Preview of picture 2"))
      .toHaveAttribute("data-address", address("two.gif"));
  });

  describe.each(["mouse", "keyboard"] as const)("with the %s", (how) => {
    test("adds a picture and puts the focus in its address", async () => {
      vi.mocked(updateProject).mockResolvedValue(project);
      const { onSaved } = await renderForm(withPictures("one.png"));

      await use("Add picture", how);
      expect(document.activeElement).toBe(addressOf(2).element());
      await userEvent.keyboard(address("new.gif"));
      await expect.element(page.getByAltText("Preview of picture 2")).toBeInTheDocument();
      await page.getByLabelText(/^Description of picture 2/).fill("A new one");
      await use("Save Changes", how);

      await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
      const expected: ProjectPicture[] = [
        { url: address("one.png"), description: "About one.png" },
        { url: address("new.gif"), description: "A new one" },
      ];
      expect(updateProject).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ pictures: expected }),
      );
    });

    test("moves a picture, and the focus stays with it", async () => {
      await renderForm(withPictures("one.png", "two.png", "three.png"));

      await use("Move picture 3 up", how);
      expect(addresses()).toEqual(["one.png", "three.png", "two.png"]);
      expect(focused()).toBe("Move picture 2 up");

      await use("Move picture 2 up", how);
      expect(addresses()).toEqual(["three.png", "one.png", "two.png"]);
      expect(focused()).toBe("Move picture 1 down"); // up is not possible any more

      await use("Move picture 1 down", how);
      expect(focused()).toBe("Move picture 2 down");
      await use("Move picture 2 down", how);
      expect(addresses()).toEqual(["one.png", "two.png", "three.png"]);
      expect(focused()).toBe("Move picture 3 up");
    });

    test("removes a picture, and the focus goes to its neighbour", async () => {
      await renderForm(withPictures("one.png", "two.png", "three.png"));

      await use("Remove picture 2", how);
      expect(addresses()).toEqual(["one.png", "three.png"]);
      expect(focused()).toBe("Remove picture 2");

      await use("Remove picture 2", how);
      expect(focused()).toBe("Remove picture 1");

      await use("Remove picture 1", how);
      expect(addresses()).toEqual([]);
      expect(document.activeElement).toBe(button("Add picture").element());
    });
  });

  test("the first picture cannot move up and the last cannot move down", async () => {
    await renderForm(withPictures("one.png", "two.png"));

    await expect.element(button("Move picture 1 up")).toBeDisabled();
    await expect.element(button("Move picture 1 down")).toBeEnabled();
    await expect.element(button("Move picture 2 up")).toBeEnabled();
    await expect.element(button("Move picture 2 down")).toBeDisabled();
  });

  test("gives every wrong address its own message and keeps everything typed", async () => {
    await renderForm(withPictures("good.png", "a.png", "b.png", "c.png"));
    await page.getByLabelText("Title").fill("Typed title");
    await addressOf(2).fill("");
    await addressOf(3).fill("example.com/a.png");
    await addressOf(4).fill("https://example.com/a.png");

    await saveButton.click();

    await expect.element(addressOf(1)).not.toHaveAccessibleDescription();
    await expect
      .element(addressOf(2))
      .toHaveAccessibleDescription("Fill in an address, or remove this picture.");
    await expect
      .element(addressOf(3))
      .toHaveAccessibleDescription("This address is not complete. It must start with https://");
    await expect
      .element(addressOf(4))
      .toHaveAccessibleDescription(
        /^The site cannot load pictures from this place\. It can only use res\.cloudinary\.com and /,
      );
    expect(document.activeElement).toBe(addressOf(2).element());
    expect(updateProject).not.toHaveBeenCalled();
    await expect.element(page.getByLabelText("Title")).toHaveValue("Typed title");
    await expect.element(addressOf(3)).toHaveValue("example.com/a.png");

    await addressOf(3).fill(address("b.png"));
    await expect.element(addressOf(3)).not.toHaveAccessibleDescription();
    await expect.element(addressOf(2)).toHaveAccessibleDescription();
  });

  test("only shows a preview for an address the site can use", async () => {
    await renderForm(withPictures("one.png"));
    await expect.element(page.getByAltText("Preview of picture 1")).toBeInTheDocument();

    for (const wrong of ["", "https://exam", "https://example.com/a.png"]) {
      await addressOf(1).fill(wrong);
      await expect.element(page.getByAltText("Preview of picture 1")).not.toBeInTheDocument();
    }
  });

  test("warns when a picture does not load, and still saves it", async () => {
    vi.mocked(updateProject).mockResolvedValue(project);
    const { onSaved } = await renderForm(withPictures("gone.png"));

    page.getByAltText("Preview of picture 1").element().dispatchEvent(new Event("error"));
    await expect.element(page.getByText(/This picture does not load/)).toBeVisible();

    await saveButton.click();
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  });

  test("keeps every field after a failed save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValue(new Error("no connection"));
    await renderForm(withPictures("one.png"));
    const fields = {
      Title: "Typed title",
      "Tags (comma-separated)": "a, b",
      Duration: "1 day",
      "GitHub Link": "https://github.com/x",
      "Address of picture 1": address("typed.png"),
    };
    for (const [label, value] of Object.entries(fields))
      await page.getByLabelText(label).fill(value);

    await saveButton.click();

    await expect.element(page.getByRole("alert")).toBeVisible();
    for (const [label, value] of Object.entries(fields)) {
      await expect.element(page.getByLabelText(label)).toHaveValue(value);
    }
  });

  test("with twenty pictures the last one and the save button can be used", async () => {
    vi.mocked(updateProject).mockResolvedValue(project);
    const names = Array.from({ length: 20 }, (_, index) => `${index + 1}.png`);
    const { onSaved } = await renderForm(withPictures(...names));

    await button("Move picture 20 up").click();
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(vi.mocked(updateProject).mock.lastCall![1].pictures.map(({ url }) => url)).toEqual(
      [...names.slice(0, 18), "20.png", "19.png"].map(address),
    );
  });
});

describe("closing the ProjectFormDialog", () => {
  const ways = [
    ["the close button", () => button("Close").click()],
    ["Escape", () => userEvent.keyboard("{Escape}")],
  ] as const;

  test.each(ways)("%s closes without a question when nothing changed", async (_, close) => {
    const confirm = vi.spyOn(globalThis, "confirm");
    const { onClose } = await renderForm(withPictures("one.png"));

    await close();

    expect(onClose).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
  });

  test.each(ways)("%s asks first when something changed", async (_, close) => {
    const confirm = vi.spyOn(globalThis, "confirm").mockReturnValue(false);
    const { onClose } = await renderForm(withPictures("one.png", "two.png"));
    await button("Move picture 2 up").click();

    await close();
    expect(confirm).toHaveBeenCalledExactlyOnceWith(
      "Close without saving? Your changes will be lost.",
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(addresses()).toEqual(["two.png", "one.png"]);

    confirm.mockReturnValue(true);
    await close();
    expect(onClose).toHaveBeenCalledOnce();
  });

  test("does not close while saving, and asks nothing after a successful save", async () => {
    const confirm = vi.spyOn(globalThis, "confirm");
    let answer: (saved: Project) => void = () => {};
    vi.mocked(updateProject).mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { onSaved, onClose } = await renderForm(project);
    await page.getByLabelText("Title").fill("Changed");
    await saveButton.click();

    await expect.element(button("Close")).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();

    answer(project);
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(confirm).not.toHaveBeenCalled();
  });
});
