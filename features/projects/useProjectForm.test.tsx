import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, renderHook } from "vitest-browser-react";
import { createProject, updateProject } from "@/features/projects/actions";
import type { Project } from "@/features/projects/types";
import { useProjectForm } from "@/features/projects/useProjectForm";

vi.mock("@/features/projects/actions", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

const address = (name: string) => `https://res.cloudinary.com/demo/${name}.png`;

const project: Project = {
  id: 7,
  title: "Portfolio",
  description: "A retro desktop",
  tags: ["Next.js", "TypeScript"],
  duration: "3 months",
  layout: "block",
  pictures: [
    { url: address("one"), description: "First" },
    { url: address("two"), description: "" },
    { url: address("three"), description: "Third" },
  ],
  githubLink: "https://github.com/example/portfolio",
  isVisible: false,
  updatedAt: "2026-12-24T00:00:00.000Z",
  desktopIconSrc: "",
};

const onSaved = vi.fn();

async function openForm(edited: Project | null = project) {
  const { result, act } = await renderHook(() => useProjectForm(edited, onSaved));
  const form = () => result.current;
  const names = () => form().draft.pictures.map(({ url }) => url.match(/(\w*)\.png$/)?.[1] ?? url);
  const keyOf = (name: string) =>
    form().draft.pictures.find(({ url }) => url === address(name))!.key;

  return { form, act, names, keyOf };
}

beforeEach(() => {
  vi.mocked(updateProject).mockResolvedValue(project);
  vi.mocked(createProject).mockResolvedValue(project);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("the list of pictures", () => {
  test("adds an empty picture at the end, each with its own key", async () => {
    const { form, act } = await openForm();
    await act(() => form().addPicture());
    await act(() => form().addPicture());

    const { pictures } = form().draft;
    expect(pictures).toHaveLength(5);
    expect(pictures.at(-1)).toMatchObject({ url: "", description: "" });
    expect(new Set(pictures.map(({ key }) => key)).size).toBe(5);
  });

  test("a new picture never gets the key of a removed one", async () => {
    const { form, act, keyOf } = await openForm();
    const removed = keyOf("three");
    await act(() => form().removePicture(removed));
    await act(() => form().addPicture());

    expect(form().draft.pictures.at(-1)!.key).not.toBe(removed);
  });

  test("changes only the chosen picture", async () => {
    const { form, act, keyOf } = await openForm();
    await act(() => form().changePicture(keyOf("two"), { description: "Second" }));

    expect(form().draft.pictures.map(({ description }) => description)).toEqual([
      "First",
      "Second",
      "Third",
    ]);
  });

  test("moves a picture with its key, and does nothing at the ends", async () => {
    const { form, act, names, keyOf } = await openForm();
    const three = keyOf("three");

    await act(() => form().movePicture(three, "up"));
    expect(names()).toEqual(["one", "three", "two"]);
    expect(keyOf("three")).toBe(three);

    await act(() => form().movePicture(three, "up"));
    await act(() => form().movePicture(three, "up"));
    expect(names()).toEqual(["three", "one", "two"]);

    await act(() => form().movePicture(keyOf("two"), "down"));
    expect(names()).toEqual(["three", "one", "two"]);

    await act(() => form().movePicture(three, "down"));
    expect(names()).toEqual(["one", "three", "two"]);
  });

  test("removes a picture", async () => {
    const { form, act, names, keyOf } = await openForm();
    await act(() => form().removePicture(keyOf("one")));

    expect(names()).toEqual(["two", "three"]);
  });
});

describe("saving", () => {
  test("sends the whole project with clean tags and pictures", async () => {
    const { form, act, keyOf } = await openForm();
    await act(() => {
      form().setField("tags", " React ,, CSS ");
      form().setField("layout", "mobile");
      form().changePicture(keyOf("two"), { url: `  ${address("two")} `, description: " Second " });
    });
    await act(() => form().submit());

    expect(updateProject).toHaveBeenCalledExactlyOnceWith(7, {
      title: "Portfolio",
      description: "A retro desktop",
      tags: ["React", "CSS"],
      duration: "3 months",
      layout: "mobile",
      pictures: [
        { url: address("one"), description: "First" },
        { url: address("two"), description: "Second" },
        { url: address("three"), description: "Third" },
      ],
      githubLink: "https://github.com/example/portfolio",
      isVisible: false,
    });
    expect(createProject).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledExactlyOnceWith(project);
  });

  test("creates a new project: visible, in landscape and without pictures", async () => {
    const { form, act } = await openForm(null);
    await act(() => form().setField("title", "New"));
    await act(() => form().submit());

    expect(createProject).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: "New", layout: "landscape", pictures: [], isVisible: true }),
    );
    expect(updateProject).not.toHaveBeenCalled();
  });

  test("sends nothing when addresses are wrong and gives each picture its own problem", async () => {
    const { form, act, keyOf } = await openForm();
    const keys = form().draft.pictures.map(({ key }) => key);
    await act(() => {
      form().changePicture(keyOf("one"), { url: "  " });
      form().changePicture(keyOf("two"), { url: "www.example.com/a.png" });
      form().changePicture(keyOf("three"), { url: "https://example.com/a.png" });
    });
    const typed = form().draft;

    let firstWrong: number | null = null;
    await act(() => {
      firstWrong = form().submit();
    });

    expect(firstWrong).toBe(keys[0]);
    expect(form().problems).toEqual({
      [keys[0]]: "empty",
      [keys[1]]: "invalid",
      [keys[2]]: "notAllowed",
    });
    expect(form().draft).toEqual(typed);
    expect(updateProject).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  test("a problem goes away when that address changes, and moves along with its picture", async () => {
    const { form, act, keyOf } = await openForm();
    const [one, two] = [keyOf("one"), keyOf("two")];
    await act(() => {
      form().changePicture(one, { url: "" });
      form().changePicture(two, { url: "nothing" });
    });
    await act(() => form().submit());

    await act(() => form().changePicture(one, { description: "Still wrong" }));
    await act(() => form().movePicture(one, "down"));
    expect(form().problems[one]).toBe("empty");

    await act(() => form().changePicture(one, { url: "h" }));
    expect(form().problems[one]).toBeUndefined();
    expect(form().problems[two]).toBe("invalid");
  });

  test("keeps everything after a failed save and can save again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValueOnce(new Error("no connection"));
    const { form, act } = await openForm();
    await act(() => form().setField("title", "Typed"));
    const typed = form().draft;

    await act(() => form().submit());
    expect(form().saveFailed).toBe(true);
    expect(form().draft).toEqual(typed);
    expect(onSaved).not.toHaveBeenCalled();

    await act(() => form().submit());
    expect(form().saveFailed).toBe(false);
    expect(onSaved).toHaveBeenCalledOnce();
  });

  test("says that it is saving until the answer is there", async () => {
    let answer: (saved: Project) => void = () => {};
    vi.mocked(updateProject).mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { form, act } = await openForm();
    form().submit();

    await vi.waitFor(() => expect(form().isSaving).toBe(true));
    await act(() => answer(project));
    await vi.waitFor(() => expect(form().isSaving).toBe(false));
  });
});

describe("isChanged", () => {
  type Form = ReturnType<typeof useProjectForm>;

  test.each<[string, (form: Form) => void, (form: Form) => void]>([
    ["title", (f) => f.setField("title", "x"), (f) => f.setField("title", project.title)],
    [
      "description",
      (f) => f.setField("description", "x"),
      (f) => f.setField("description", project.description),
    ],
    ["tags", (f) => f.setField("tags", "x"), (f) => f.setField("tags", "Next.js, TypeScript")],
    ["duration", (f) => f.setField("duration", "x"), (f) => f.setField("duration", "3 months")],
    [
      "GitHub link",
      (f) => f.setField("githubLink", "x"),
      (f) => f.setField("githubLink", project.githubLink),
    ],
    ["visibility", (f) => f.setField("isVisible", true), (f) => f.setField("isVisible", false)],
    ["layout", (f) => f.setField("layout", "mobile"), (f) => f.setField("layout", "block")],
    ["order of the pictures", (f) => f.movePicture(0, "down"), (f) => f.movePicture(0, "up")],
    ["number of pictures", (f) => f.addPicture(), (f) => f.removePicture(3)],
    [
      "description of a picture",
      (f) => f.changePicture(1, { description: "x" }),
      (f) => f.changePicture(1, { description: "" }),
    ],
  ])("follows the %s, also when it is put back", async (_, change, putBack) => {
    const { form, act } = await openForm();
    expect(form().isChanged).toBe(false);

    await act(() => change(form()));
    expect(form().isChanged).toBe(true);

    await act(() => putBack(form()));
    expect(form().isChanged).toBe(false);
  });
});
