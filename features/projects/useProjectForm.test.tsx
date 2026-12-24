import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, renderHook } from "vitest-browser-react";
import { createProject, updateProject } from "@/features/projects/actions";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { Project } from "@/features/projects/types";
import { useProjectForm, type WrongField } from "@/features/projects/useProjectForm";

vi.mock("@/features/projects/actions", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

const address = (name: string) => `https://res.cloudinary.com/demo/${name}.png`;

const threePictures = [
  { url: address("one"), description: "First" },
  { url: address("two"), description: "" },
  { url: address("three"), description: "Third" },
];
const newest = testVersion({ layout: "block", pictures: threePictures });
const project = testProject({ isVisible: false, versions: [newest] });
const named = testProject({
  versions: ["v3", "v2", "v1"].map((name) => testVersion({ name, description: `Text of ${name}` })),
});

const onSaved = vi.fn();
const yes = () => true;

type Form = ReturnType<typeof useProjectForm>;

/** The problems with the pictures of the open version. */
const problemOf = (form: () => Form) => form().problems.get(form().openVersion.key)?.pictures ?? {};

async function openForm(edited: Project | null = project) {
  const { result, act } = await renderHook(() => useProjectForm(edited, onSaved));
  const form = () => result.current;
  const names = () =>
    form().openVersion.pictures.map(({ url }) => url.match(/(\w*)\.png$/)?.[1] ?? url);
  const keyOf = (name: string) =>
    form().openVersion.pictures.find(({ url }) => url === address(name))!.key;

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

    const { pictures } = form().openVersion;
    expect(pictures).toHaveLength(5);
    expect(pictures.at(-1)).toMatchObject({ url: "", description: "" });
    expect(new Set(pictures.map(({ key }) => key)).size).toBe(5);
  });

  test("a new picture never gets the key of a removed one", async () => {
    const { form, act, keyOf } = await openForm();
    const removed = keyOf("three");
    await act(() => form().removePicture(removed));
    await act(() => form().addPicture());

    expect(form().openVersion.pictures.at(-1)!.key).not.toBe(removed);
  });

  test("changes only the chosen picture", async () => {
    const { form, act, keyOf } = await openForm();
    await act(() => form().changePicture(keyOf("two"), { description: "Second" }));

    expect(form().openVersion.pictures.map(({ description }) => description)).toEqual([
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

describe("the open version", () => {
  const keyOfVersion = (form: Form, name: string) =>
    form.draft.versions.find((version) => version.name === name)!.key;

  test("is the newest at first, and a new one after adding or copying", async () => {
    const { form, act } = await openForm(named);
    expect(form().openVersion.name).toBe("v3");

    await act(() => form().addVersion());
    expect(form().openVersion).toBe(form().draft.versions[0]);
    expect(form().openVersion).toMatchObject({ name: "", description: "" });

    await act(() => form().addVersion(keyOfVersion(form(), "v1")));
    expect(form().openVersion).toBe(form().draft.versions[0]);
    expect(form().openVersion).toMatchObject({ name: "", description: "Text of v1" });
  });

  test("gets the text and pictures, and no other version does", async () => {
    const { form, act } = await openForm(named);
    await act(() => form().showVersion(keyOfVersion(form(), "v2")));
    expect(form().isChanged).toBe(false);

    await act(() => {
      form().changeOpenVersion({ description: "Typed" });
      form().addPicture();
    });

    expect(form().draft.versions.map(({ description }) => description)).toEqual([
      "Text of v3",
      "Typed",
      "Text of v1",
    ]);
    expect(form().draft.versions.map(({ pictures }) => pictures.length)).toEqual([0, 1, 0]);
  });

  test("stays the same when versions move", async () => {
    const { form, act } = await openForm(named);
    await act(() => form().moveVersion(keyOfVersion(form(), "v1"), "up"));
    await act(() => form().moveVersion(keyOfVersion(form(), "v3"), "down"));

    expect(form().openVersion.name).toBe("v3");
  });

  test("becomes the one in its place when it is removed, or the one above", async () => {
    const { form, act } = await openForm(named);
    const remove = (name: string) => act(() => form().removeVersion(keyOfVersion(form(), name)));

    await act(() => form().showVersion(keyOfVersion(form(), "v2")));
    await remove("v3");
    expect(form().openVersion.name).toBe("v2");
    await remove("v2");
    expect(form().openVersion.name).toBe("v1");

    const again = await openForm(named);
    await again.act(() => again.form().showVersion(keyOfVersion(again.form(), "v1")));
    await again.act(() => again.form().removeVersion(keyOfVersion(again.form(), "v1")));
    expect(again.form().openVersion.name).toBe("v2");
  });
});

describe("saving", () => {
  test("sends the whole project with clean tags and pictures", async () => {
    const { form, act, keyOf } = await openForm();
    await act(() => {
      form().changeOpenVersion({ tags: " React ,, CSS " });
      form().changeOpenVersion({ layout: "mobile" });
      form().changePicture(keyOf("two"), { url: `  ${address("two")} `, description: " Second " });
    });
    await act(() => form().submit(yes));

    expect(updateProject).toHaveBeenCalledExactlyOnceWith(7, {
      title: "Portfolio",
      isVisible: false,
      versions: [
        {
          name: "",
          description: "A retro desktop portfolio",
          tags: ["React", "CSS"],
          duration: "3 months",
          layout: "mobile",
          pictures: [
            { url: address("one"), description: "First" },
            { url: address("two"), description: "Second" },
            { url: address("three"), description: "Third" },
          ],
          githubLink: "https://github.com/example/portfolio",
        },
      ],
    });
    expect(createProject).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledExactlyOnceWith(project);
  });

  test("creates a new project: visible, in landscape and without pictures", async () => {
    const { form, act } = await openForm(null);
    await act(() => form().changeProject({ title: "New" }));
    await act(() => form().submit(yes));

    expect(createProject).toHaveBeenCalledExactlyOnceWith({
      title: "New",
      isVisible: true,
      versions: [expect.objectContaining({ name: "", layout: "landscape", pictures: [] })],
    });
    expect(updateProject).not.toHaveBeenCalled();
  });

  test("sends nothing when addresses are wrong and gives each picture its own problem", async () => {
    const { form, act, keyOf } = await openForm();
    const keys = form().openVersion.pictures.map(({ key }) => key);
    await act(() => {
      form().changePicture(keyOf("one"), { url: "  " });
      form().changePicture(keyOf("two"), { url: "www.example.com/a.png" });
      form().changePicture(keyOf("three"), { url: "https://example.com/a.png" });
    });
    const typed = form().draft;

    let firstWrong: WrongField | null = null;
    await act(() => {
      firstWrong = form().submit(yes);
    });

    expect(firstWrong).toEqual({ field: "picture", key: keys[0] });
    expect(problemOf(form)).toEqual({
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
    await act(() => form().submit(yes));

    await act(() => form().changePicture(one, { description: "Still wrong" }));
    await act(() => form().movePicture(one, "down"));
    expect(problemOf(form)[one]).toBe("empty");

    await act(() => form().changePicture(one, { url: "h" }));
    expect(problemOf(form)[one]).toBeUndefined();
    expect(problemOf(form)[two]).toBe("invalid");
  });

  test("keeps everything after a failed save and can save again", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValueOnce(new Error("no connection"));
    const { form, act } = await openForm();
    await act(() => form().changeProject({ title: "Typed" }));
    const typed = form().draft;

    await act(() => form().submit(yes));
    expect(form().saveFailed).toBe(true);
    expect(form().draft).toEqual(typed);
    expect(onSaved).not.toHaveBeenCalled();

    await act(() => form().submit(yes));
    expect(form().saveFailed).toBe(false);
    expect(onSaved).toHaveBeenCalledOnce();
  });

  test("sends all versions at once, and everything is still there after it failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(updateProject).mockRejectedValueOnce(new Error("no connection"));
    const { form, act } = await openForm(named);
    await act(() => form().addVersion(form().openVersion.key));
    await act(() => form().changeOpenVersion({ name: " v4 " }));
    const typed = form().draft;

    await act(() => form().submit(yes));

    expect(updateProject).toHaveBeenCalledOnce();
    expect(vi.mocked(updateProject).mock.lastCall![1].versions.map(({ name }) => name)).toEqual([
      "v4",
      "v3",
      "v2",
      "v1",
    ]);
    expect(form().draft).toEqual(typed);
    expect(form().openVersion.name).toBe(" v4 ");
  });

  test("says that it is saving until the answer is there", async () => {
    let answer: (saved: Project) => void = () => {};
    vi.mocked(updateProject).mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { form, act } = await openForm();
    form().submit(yes);

    await vi.waitFor(() => expect(form().isSaving).toBe(true));
    await act(() => answer(project));
    await vi.waitFor(() => expect(form().isSaving).toBe(false));
  });
});

describe("isChanged", () => {
  test.each<[string, (form: Form) => void, (form: Form) => void]>([
    [
      "title",
      (f) => f.changeProject({ title: "x" }),
      (f) => f.changeProject({ title: project.title }),
    ],
    [
      "description",
      (f) => f.changeOpenVersion({ description: "x" }),
      (f) => f.changeOpenVersion({ description: newest.description }),
    ],
    [
      "tags",
      (f) => f.changeOpenVersion({ tags: "x" }),
      (f) => f.changeOpenVersion({ tags: "Next.js, TypeScript" }),
    ],
    [
      "duration",
      (f) => f.changeOpenVersion({ duration: "x" }),
      (f) => f.changeOpenVersion({ duration: "3 months" }),
    ],
    [
      "GitHub link",
      (f) => f.changeOpenVersion({ githubLink: "x" }),
      (f) => f.changeOpenVersion({ githubLink: newest.githubLink }),
    ],
    [
      "visibility",
      (f) => f.changeProject({ isVisible: true }),
      (f) => f.changeProject({ isVisible: false }),
    ],
    [
      "layout",
      (f) => f.changeOpenVersion({ layout: "mobile" }),
      (f) => f.changeOpenVersion({ layout: "block" }),
    ],
    ["order of the pictures", (f) => f.movePicture(1, "down"), (f) => f.movePicture(1, "up")],
    ["number of pictures", (f) => f.addPicture(), (f) => f.removePicture(4)],
    [
      "description of a picture",
      (f) => f.changePicture(2, { description: "x" }),
      (f) => f.changePicture(2, { description: "" }),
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
