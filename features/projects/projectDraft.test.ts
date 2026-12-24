import { describe, expect, test } from "vitest";
import {
  addEmptyVersion,
  addPicture,
  changePicture,
  changeVersion,
  copyVersion,
  createDraft,
  findEmptyVersions,
  findProblems,
  hasSameContent,
  keepOpenProblems,
  movePicture,
  moveVersion,
  removePicture,
  removeVersion,
  toInput,
  type ProjectDraft,
} from "@/features/projects/projectDraft";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { ProjectVersion } from "@/features/projects/types";

const address = (name: string) => `https://res.cloudinary.com/demo/${name}.png`;
const picture = (name: string) => ({ url: address(name), description: name });

const draftOf = (...versions: Partial<ProjectVersion>[]) =>
  createDraft(testProject({ versions: versions.map(testVersion) }));

const two = () =>
  draftOf(
    { name: "v2", description: "Second", pictures: [picture("a"), picture("b")] },
    { name: "v1", description: "First", pictures: [picture("c")] },
  );

const names = ({ versions }: ProjectDraft) => versions.map(({ name }) => name);

function allKeys({ versions }: ProjectDraft) {
  return versions.flatMap(({ key, pictures }) => [key, ...pictures.map((item) => item.key)]);
}

function expectUniqueKeys(draft: ProjectDraft) {
  const keys = allKeys(draft);
  expect(new Set(keys).size).toBe(keys.length);
  expect(Math.max(...keys)).toBeLessThan(draft.nextKey);
}

describe("createDraft", () => {
  test("has the versions in order, tags as one text, and a key for everything", () => {
    const draft = two();

    expect(names(draft)).toEqual(["v2", "v1"]);
    expect(draft.versions[0].tags).toBe("Next.js, TypeScript");
    expectUniqueKeys(draft);
  });

  test("starts a new project visible, with one empty version in landscape", () => {
    const { title, isVisible, versions } = createDraft(null);

    expect({ title, isVisible }).toEqual({ title: "", isVisible: true });
    expect(versions).toEqual([
      {
        key: 0,
        name: "",
        description: "",
        tags: "",
        duration: "",
        layout: "landscape",
        pictures: [],
        githubLink: "",
      },
    ]);
  });
});

describe("the list of versions", () => {
  test("a new version is empty and on top", () => {
    const draft = addEmptyVersion(two());

    expect(names(draft)).toEqual(["", "v2", "v1"]);
    expect(draft.versions[0]).toMatchObject({ description: "", layout: "landscape", pictures: [] });
    expectUniqueKeys(draft);
  });

  test("a copy has what is typed now, without the name, and lives on its own", () => {
    const [second, first] = two().versions;
    let draft = changeVersion(two(), first.key, { description: "Typed", tags: "a,, b" });
    draft = copyVersion(draft, first.key);
    const [copy] = draft.versions;

    expect(names(draft)).toEqual(["", "v2", "v1"]);
    expect(copy).toMatchObject({ description: "Typed", tags: "a,, b" });
    expect(copy.pictures).toEqual([expect.objectContaining(picture("c"))]);
    expectUniqueKeys(draft);

    draft = changePicture(draft, copy.pictures[0].key, { url: "changed" });
    draft = changeVersion(draft, copy.key, { description: "Copy" });
    expect(draft.versions[1]).toEqual(second);
    expect(draft.versions[2]).toMatchObject({ description: "Typed" });
    expect(draft.versions[2].pictures[0].url).toBe(address("c"));
  });

  test("moves a version, and does nothing at the ends", () => {
    const draft = two();
    const [second, first] = draft.versions;

    expect(names(moveVersion(draft, first.key, "up"))).toEqual(["v1", "v2"]);
    expect(names(moveVersion(draft, second.key, "down"))).toEqual(["v1", "v2"]);
    expect(names(moveVersion(draft, second.key, "up"))).toEqual(["v2", "v1"]);
    expect(names(moveVersion(draft, first.key, "down"))).toEqual(["v2", "v1"]);
  });

  test("removes a version, but never the only one", () => {
    let draft = two();
    draft = removeVersion(draft, draft.versions[0].key);
    expect(names(draft)).toEqual(["v1"]);

    expect(removeVersion(draft, draft.versions[0].key)).toBe(draft);
  });
});

test("the pictures of one version change without the others", () => {
  let draft = two();
  const [second, first] = draft.versions;

  draft = addPicture(draft, second.key);
  draft = movePicture(draft, second.pictures[1].key, "up");
  draft = removePicture(draft, second.pictures[0].key);

  expect(draft.versions[0].pictures.map(({ url }) => url)).toEqual([address("b"), ""]);
  expect(draft.versions[1]).toEqual(first);
  expectUniqueKeys(draft);
});

test("toInput gives clean names, tags and pictures in order, and no keys", () => {
  let draft = two();
  const [second] = draft.versions;
  draft = changeVersion(draft, second.key, { name: " v2 ", tags: " React ,, CSS " });
  draft = changePicture(draft, second.pictures[0].key, { url: ` ${address("a")} ` });

  expect(toInput(draft)).toEqual({
    title: "Portfolio",
    isVisible: true,
    versions: [
      testVersion({
        name: "v2",
        description: "Second",
        tags: ["React", "CSS"],
        pictures: [picture("a"), picture("b")],
      }),
      testVersion({ name: "v1", description: "First", pictures: [picture("c")] }),
    ],
  });
});

describe("hasSameContent", () => {
  const draft = two();
  const [second, first] = draft.versions;
  const same = (change: (draft: ProjectDraft) => ProjectDraft) =>
    hasSameContent(change(draft), draft);

  test("sees every change", () => {
    expect(same((d) => ({ ...d, title: "x" }))).toBe(false);
    expect(same((d) => ({ ...d, isVisible: false }))).toBe(false);
    expect(same(addEmptyVersion)).toBe(false);
    expect(same((d) => moveVersion(d, first.key, "up"))).toBe(false);
    expect(same((d) => removeVersion(d, first.key))).toBe(false);
    expect(same((d) => changeVersion(d, first.key, { name: "x" }))).toBe(false);
    expect(same((d) => changePicture(d, first.pictures[0].key, { description: "x" }))).toBe(false);
  });

  test("does not count what was undone", () => {
    expect(same((d) => d)).toBe(true);
    expect(
      same((d) => {
        const added = addEmptyVersion(d);
        return removeVersion(added, added.versions[0].key);
      }),
    ).toBe(true);
    expect(same((d) => moveVersion(moveVersion(d, second.key, "down"), second.key, "up"))).toBe(
      true,
    );
  });
});

describe("findProblems", () => {
  test("finds names and addresses in all versions, by key", () => {
    const draft = draftOf(
      { name: "ok", pictures: [picture("a")] },
      {
        name: " ",
        pictures: [picture("b"), { url: "https://example.com/a.png", description: "" }],
      },
      { name: "OK" },
    );
    const [first, second, third] = draft.versions;

    expect([...findProblems(draft)]).toEqual([
      [first.key, { name: "taken", pictures: {} }],
      [second.key, { name: "empty", pictures: { [second.pictures[1].key]: "notAllowed" } }],
      [third.key, { name: "taken", pictures: {} }],
    ]);
  });

  test("is empty when everything is right, also without a name for the only version", () => {
    expect(findProblems(two()).size).toBe(0);
    expect(findProblems(draftOf({ name: "" })).size).toBe(0);
  });
});

describe("keepOpenProblems", () => {
  const draft = draftOf(
    { name: "v1", pictures: [{ url: "", description: "" }] },
    { name: "v1", pictures: [{ url: "x", description: "" }] },
  );
  const [first, second] = draft.versions;
  const left = (change: (draft: ProjectDraft) => ProjectDraft) => [
    ...keepOpenProblems(findProblems(draft), draft, change(draft)),
  ];

  test("one new name solves two equal names", () => {
    expect(left((d) => changeVersion(d, first.key, { name: "v2" }))).toEqual([
      [first.key, { pictures: { [first.pictures[0].key]: "empty" } }],
      [second.key, { pictures: { [second.pictures[0].key]: "invalid" } }],
    ]);
  });

  test("forgets an address that changed and a version that is gone", () => {
    const problems = left((d) =>
      changePicture(removeVersion(d, second.key), first.pictures[0].key, { url: "h" }),
    );
    expect(problems).toEqual([]);
  });

  test("adds no new problems before the next save", () => {
    const fine = two();
    const wrong = changeVersion(fine, fine.versions[0].key, { name: "" });
    expect(keepOpenProblems(findProblems(fine), fine, wrong).size).toBe(0);
  });
});

test("findEmptyVersions looks at text and pictures, only next to other versions", () => {
  const empty = { description: " ", tags: ["only a tag"] };

  expect(names({ ...two(), versions: findEmptyVersions(two()) })).toEqual([]);
  expect(findEmptyVersions(draftOf(empty))).toEqual([]);
  expect(
    findEmptyVersions(
      draftOf(
        { name: "text" },
        { name: "empty", ...empty },
        { name: "picture", ...empty, pictures: [picture("a")] },
      ),
    ).map(({ name }) => name),
  ).toEqual(["empty"]);
});
