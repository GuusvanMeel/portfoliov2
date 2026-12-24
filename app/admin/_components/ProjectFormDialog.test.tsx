import type { ComponentProps } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

import ProjectFormDialog from "@/app/admin/_components/ProjectFormDialog";
import { createProject, updateProject } from "@/features/projects/actions";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { Project, ProjectPicture, ProjectVersion } from "@/features/projects/types";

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

const project = testProject({
  id: 1,
  title: "Test project",
  versions: [testVersion({ layout: "block", githubLink: "" })],
});

const withVersions = (...versions: Partial<ProjectVersion>[]): Project => ({
  ...project,
  versions: versions.map(testVersion),
});

/** The versions of the last save. */
const savedVersions = () => vi.mocked(updateProject).mock.lastCall![1].versions;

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
    const saved = withVersions({ layout: "mobile" });
    vi.mocked(updateProject).mockResolvedValue(saved);
    const { onSaved } = await renderForm(project);

    await layoutChoice.selectOptions("mobile");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    expect(updateProject).toHaveBeenCalledWith(1, expect.anything());
    expect(savedVersions()[0].layout).toBe("mobile");
  });

  test("creates a project in landscape when nothing is chosen", async () => {
    vi.mocked(createProject).mockResolvedValue(project);
    const { onSaved } = await renderForm(null);

    await page.getByLabelText("Title").fill("New project");
    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(vi.mocked(createProject).mock.lastCall![0].versions).toEqual([
      expect.objectContaining({ name: "", layout: "landscape" }),
    ]);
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
const pictures = (...names: string[]) =>
  names.map((name) => ({ url: address(name), description: `About ${name}` }));
const withPictures = (...names: string[]) => withVersions({ pictures: pictures(...names) });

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
      expect(savedVersions()[0].pictures).toEqual(expected);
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
    expect(savedVersions()[0].pictures.map(({ url }) => url)).toEqual(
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

const parts = (name: string) => [
  ...document.querySelectorAll<HTMLElement>(`[data-cy="version-${name}"]`),
];
const listed = () =>
  parts("item").map((item) => {
    const says = (text: string) => (item.textContent.includes(text) ? text : "");
    return [
      item.querySelector("[data-cy='version-open'] > span")!.textContent,
      says("Open below"),
      says("Newest: visitors see this first"),
      item.querySelector("[data-cy='version-problems']")?.textContent ?? "",
    ]
      .filter(Boolean)
      .join(" | ");
  });
const versionNames = () => listed().map((item) => item.split(" | ")[0]);
const open = (position: number) => page.elementLocator(parts("open")[position - 1]).click();
const nameField = page.getByLabelText("Version name");
const descriptionField = page.getByLabelText("Description", { exact: true });

describe("ProjectFormDialog versions", () => {
  const three = () =>
    withVersions(
      { name: "v3", description: "Third", pictures: pictures("three.png") },
      { name: "", description: "Second" },
      { name: "v1", description: "First", layout: "mobile" },
    );

  test("lists the versions with the newest on top, and opens that one", async () => {
    await renderForm(three());

    expect(listed()).toEqual([
      "v3 | Open below | Newest: visitors see this first",
      "Version without a name",
      "v1",
    ]);
    await expect.element(descriptionField).toHaveValue("Third");
    expect(page.getByLabelText("Title").elements()).toHaveLength(1);
    expect(document.querySelectorAll('[data-cy="form-visibility-checkbox"]')).toHaveLength(1);
  });

  test("shows the fields of the version that is opened, and keeps what is typed", async () => {
    await renderForm(three());
    await descriptionField.fill("Typed in v3");

    await open(3);
    expect(listed()[2]).toBe("v1 | Open below");
    await expect.element(page.getByRole("group", { name: "Content of v1" })).toBeVisible();
    await expect.element(descriptionField).toHaveValue("First");
    await expect.element(layoutChoice).toHaveValue("mobile");
    expect(addresses()).toEqual([]);
    await nameField.fill("First one");

    await open(1);
    await expect.element(descriptionField).toHaveValue("Typed in v3");
    expect(addresses()).toEqual(["three.png"]);
    expect(versionNames()).toEqual(["v3", "Version without a name", "First one"]);
  });

  test("adds an empty version on top and opens it", async () => {
    await renderForm(three());

    await button("Add empty version").click();

    expect(listed().slice(0, 2)).toEqual([
      "Version without a name | Open below | Newest: visitors see this first",
      "v3",
    ]);
    await expect.element(descriptionField).toHaveValue("");
    await expect.element(layoutChoice).toHaveValue("landscape");
  });

  test("makes a copy that has its own content", async () => {
    vi.mocked(updateProject).mockResolvedValue(project);
    await renderForm(three());
    await descriptionField.fill("Typed in v3");

    await button("Make a copy of v3").click();
    expect(versionNames()[0]).toBe("Version without a name");
    await expect.element(descriptionField).toHaveValue("Typed in v3");
    await nameField.fill("v4");
    await addressOf(1).fill(address("four.png"));
    await open(3);
    await nameField.fill("v2");
    await saveButton.click();

    expect(
      savedVersions().map((version) => [version.name, version.pictures.map(({ url }) => url)]),
    ).toEqual([
      ["v4", [address("four.png")]],
      ["v3", [address("three.png")]],
      ["v2", []],
      ["v1", []],
    ]);
  });

  test("moves a version, which stays open or closed", async () => {
    await renderForm(three());
    await expect.element(button("Move v3 up")).toBeDisabled();
    await expect.element(button("Move v1 down")).toBeDisabled();

    await button("Move v1 up").click();
    await button("Move v3 down").click();

    expect(listed()).toEqual([
      "v1 | Newest: visitors see this first",
      "v3 | Open below",
      "Version without a name",
    ]);
  });

  test("asks before removing a version, with its name or its place", async () => {
    const confirm = vi.spyOn(globalThis, "confirm").mockReturnValue(false);
    await renderForm(three());

    await button("Remove v3").click();
    expect(confirm).toHaveBeenLastCalledWith(
      "Remove v3? Its text and pictures are gone after saving.",
    );
    expect(versionNames()).toEqual(["v3", "Version without a name", "v1"]);

    confirm.mockReturnValue(true);
    await button("Remove v3").click();
    expect(listed()[0]).toBe(
      "Version without a name | Open below | Newest: visitors see this first",
    );
    await expect.element(descriptionField).toHaveValue("Second");

    await button("Remove version 1").click();
    expect(confirm).toHaveBeenLastCalledWith(
      "Remove version 1? Its text and pictures are gone after saving.",
    );
    expect(versionNames()).toEqual(["v1"]);
  });

  test("cannot remove or move the only version", async () => {
    await renderForm(project);

    for (const name of ["Remove version 1", "Move version 1 up", "Move version 1 down"]) {
      await expect.element(button(name)).toBeDisabled();
    }
  });
});

describe("mistakes in versions", () => {
  test("opens the topmost version with a mistake and points at its first wrong field", async () => {
    await renderForm(
      withVersions(
        { name: "v3" },
        { name: "", pictures: [{ url: "example.com/a.png", description: "" }] },
        { name: "v1", pictures: [{ url: "", description: "" }] },
      ),
    );

    await saveButton.click();

    expect(updateProject).not.toHaveBeenCalled();
    expect(listed()).toEqual([
      "v3 | Newest: visitors see this first",
      "Version without a name | Open below | 2 mistakes",
      "v1 | 1 mistake",
    ]);
    expect(document.activeElement).toBe(nameField.element());
    await expect
      .element(nameField)
      .toHaveAccessibleDescription(
        /Give this version a name\. It is needed when there are more versions\.$/,
      );

    await nameField.fill("v2");
    await addressOf(1).fill(address("two.png"));
    expect(listed()[1]).toBe("v2 | Open below");
    await saveButton.click();
    expect(listed()[2]).toBe("v1 | Open below | 1 mistake");
    expect(document.activeElement).toBe(addressOf(1).element());
  });

  test("explains a name that is too long, and one that is taken twice", async () => {
    await renderForm(withVersions({ name: "v2" }, { name: "V2 " }, { name: "x".repeat(31) }));

    await saveButton.click();
    await expect
      .element(nameField)
      .toHaveAccessibleDescription(/Another version has this name too\.$/);
    expect(listed().map((item) => item.includes("1 mistake"))).toEqual([true, true, true]);

    // One change solves both.
    await nameField.fill("v3");
    expect(listed().map((item) => item.includes("1 mistake"))).toEqual([false, false, true]);

    await saveButton.click();
    await expect
      .element(nameField)
      .toHaveAccessibleDescription(/This name is too long\. Use at most 30 characters\.$/);
    await expect.element(nameField).toHaveValue("x".repeat(31));
  });

  test("a mistake in the title goes first", async () => {
    await renderForm(withVersions({ name: "" }, { name: "" }));
    await page.getByLabelText("Title").fill("");

    await saveButton.click();

    expect(document.activeElement).toBe(page.getByLabelText("Title").element());
    expect(parts("problems")).toHaveLength(0);
  });
});

describe("empty versions", () => {
  const withEmpty = () =>
    withVersions(
      { name: "v3" },
      { name: "v2", description: " " },
      { name: "v1", description: "", tags: ["only a tag"] },
    );
  const question =
    "v2, v1 have no description and no pictures. Visitors of a visible project will see them. Save anyway?";

  test("asks once, and opens the topmost empty version when the answer is no", async () => {
    const confirm = vi.spyOn(globalThis, "confirm").mockReturnValue(false);
    await renderForm(withEmpty());

    await saveButton.click();

    expect(confirm).toHaveBeenCalledExactlyOnceWith(question);
    expect(updateProject).not.toHaveBeenCalled();
    expect(listed()[1]).toBe("v2 | Open below");
    expect(parts("problems")).toHaveLength(0);
  });

  test("saves when the answer is yes", async () => {
    vi.spyOn(globalThis, "confirm").mockReturnValue(true);
    vi.mocked(updateProject).mockResolvedValue(project);
    const { onSaved } = await renderForm(withEmpty());

    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(savedVersions()).toHaveLength(3);
  });

  test("shows mistakes before it asks", async () => {
    const confirm = vi.spyOn(globalThis, "confirm");
    await renderForm(withVersions({ name: "" }, { name: "v1", description: "" }));

    await saveButton.click();

    expect(confirm).not.toHaveBeenCalled();
    expect(listed()[0]).toContain("1 mistake");
  });

  test("never asks about the only version", async () => {
    const confirm = vi.spyOn(globalThis, "confirm");
    vi.mocked(updateProject).mockResolvedValue(project);
    const { onSaved } = await renderForm(withVersions({ description: "" }));

    await saveButton.click();

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(confirm).not.toHaveBeenCalled();
  });
});

describe("closing after only changing versions", () => {
  const two = () => withVersions({ name: "v2" }, { name: "v1" });

  test.each<[string, () => Promise<unknown>]>([
    ["adding", () => button("Add empty version").click()],
    ["copying", () => button("Make a copy of v1").click()],
    ["moving", () => button("Move v1 up").click()],
    ["renaming", () => nameField.fill("other")],
  ])("asks first after %s", async (_, change) => {
    const confirm = vi.spyOn(globalThis, "confirm").mockReturnValue(false);
    const { onClose } = await renderForm(two());

    await change();
    await button("Close").click();

    expect(confirm).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  test("asks first after removing", async () => {
    const confirm = vi.spyOn(globalThis, "confirm").mockReturnValue(true);
    const { onClose } = await renderForm(two());

    await button("Remove v1").click();
    confirm.mockReturnValue(false);
    await button("Close").click();

    expect(confirm).toHaveBeenCalledTimes(2);
    expect(onClose).not.toHaveBeenCalled();
  });

  test("does not ask when another version was only opened, or a move was undone", async () => {
    const confirm = vi.spyOn(globalThis, "confirm");
    const { onClose } = await renderForm(two());

    await open(2);
    await button("Move v1 up").click();
    await button("Move v1 down").click();
    await button("Close").click();

    expect(confirm).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
