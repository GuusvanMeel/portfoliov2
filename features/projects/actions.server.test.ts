import { beforeEach, describe, expect, test, vi } from "vitest";
import { testVersion } from "@/features/projects/projectTestHelpers";
import type { ProjectInputData } from "@/features/projects/types";

const from = vi.fn();
const requireAdmin = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServer: async () => ({ from }),
}));

vi.mock("@/features/auth/requireAdmin", () => ({
  requireAdmin: () => requireAdmin(),
}));

const actions = await import("@/features/projects/actions");

const version = testVersion({ name: "v2" });
const older = testVersion({ name: "v1", layout: "block" });
const input: ProjectInputData = { title: "Title", isVisible: true, versions: [version, older] };

const mutations = {
  createProject: () => actions.createProject(input),
  updateProject: () => actions.updateProject(1, input),
  updateProjectVisibility: () => actions.updateProjectVisibility(1, false),
  deleteProject: () => actions.deleteProject(1),
};

describe("project mutations refuse anyone who is not a signed-in admin", () => {
  beforeEach(() => {
    from.mockReset();
    requireAdmin.mockReset();
    requireAdmin.mockRejectedValue(new Error("Not authorised"));
  });

  test.each(Object.entries(mutations))("%s is refused and touches no data", async (_, run) => {
    await expect(run()).rejects.toThrow("Not authorised");
    expect(requireAdmin).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
  });

  test("reading projects needs no admin", async () => {
    const query = {
      select: () => query,
      eq: () => query,
      order: async () => ({ data: [], error: null }),
    };
    from.mockReturnValue(query);

    await expect(actions.getVisibleProjects()).resolves.toEqual([]);
    expect(requireAdmin).not.toHaveBeenCalled();
  });
});

test("a database that cannot be reached gives no projects instead of a broken page", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const query = {
    select: () => query,
    eq: () => query,
    order: async () => ({ data: null, error: { message: "fetch failed" } }),
  };
  from.mockReturnValue(query);

  await expect(actions.getVisibleProjects()).resolves.toEqual([]);
  expect(log).toHaveBeenCalled();
  log.mockRestore();
});

test("showing or hiding a project counts as a change of that project", async () => {
  requireAdmin.mockReset();
  const eq = vi.fn(async () => ({ error: null }));
  const update = vi.fn((row: { is_visible: boolean; updated_at: string }) => ({ eq, row }));
  from.mockReturnValue({ update });
  const before = Date.now();

  await actions.updateProjectVisibility(1, true);

  const [row] = update.mock.calls[0];
  expect(row.is_visible).toBe(true);
  expect(Date.parse(row.updated_at)).toBeGreaterThanOrEqual(before);
  expect(eq).toHaveBeenCalledWith("id", 1);
});

describe("saving a project checks every version on the server", () => {
  const picture = { url: "https://res.cloudinary.com/demo/image/upload/a.png", description: "A" };
  const saves = {
    createProject: (data: ProjectInputData) => actions.createProject(data),
    updateProject: (data: ProjectInputData) => actions.updateProject(1, data),
  };
  const wrongAddress = { url: "http://example.com/a.png", description: "" };
  const refusals: Record<string, unknown> = {
    "no versions": [],
    "versions that are not a list": version,
    "something that is not a version": [version, "v1"],
    "an unknown layout": [{ ...version, layout: "poster" }, older],
    "an unknown layout in an older version": [version, { ...older, layout: "poster" }],
    "a wrong address": [{ ...version, pictures: [picture, wrongAddress] }, older],
    "a wrong address in an older version": [version, { ...older, pictures: [wrongAddress] }],
    "an address that is not allowed": [
      { ...version, pictures: [{ ...picture, url: "https://example.com/a.png" }] },
      older,
    ],
    "pictures that are not a list": [{ ...version, pictures: picture.url }, older],
    "a text that is not a text": [version, { ...older, description: 1 }],
    "tags that are not a list": [version, { ...older, tags: "a" }],
    "a version without a name": [version, { ...older, name: " " }],
    "two versions with the same name": [version, { ...older, name: "V2" }],
    "a name that is too long": [version, { ...older, name: "a".repeat(31) }],
  };
  const cases = Object.entries(saves).flatMap(([name, save]) =>
    Object.entries(refusals).map(([reason, versions]) => ({ name, save, reason, versions })),
  );

  beforeEach(() => {
    from.mockReset();
    requireAdmin.mockReset();
  });

  test.each(cases)("$name refuses $reason and touches no data", async ({ save, versions }) => {
    const wrongInput = { ...input, versions } as unknown as ProjectInputData;

    await expect(save(wrongInput)).rejects.toThrow(/version/i);
    expect(requireAdmin).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
  });

  test.each(Object.entries(saves))("%s checks the admin before the input", async (_, save) => {
    requireAdmin.mockRejectedValue(new Error("Not authorised"));
    const wrongInput = { ...input, versions: [] } as unknown as ProjectInputData;

    await expect(save(wrongInput)).rejects.toThrow("Not authorised");
  });

  test.each(Object.entries(saves))("%s writes the whole project at once", async (_, save) => {
    const write = vi.fn();
    const query = {
      insert: (row: unknown) => (write(row), query),
      update: (row: unknown) => (write(row), query),
      eq: () => query,
      select: () => query,
      single: async () => ({ data: { id: 1, ...write.mock.calls[0][0] }, error: null }),
    };
    from.mockReturnValue(query);

    const messy = { url: ` ${picture.url} `, description: " A " };
    const saved = await save({
      ...input,
      versions: [
        { ...version, name: " v2 ", layout: "mobile", pictures: [messy] },
        { ...older, pictures: [messy] },
      ],
    });

    const cleanOlder = { ...older, pictures: [picture] };
    expect(from.mock.calls).toEqual([["projects"]]);
    expect(write).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        title: "Title",
        version_name: "v2",
        layout: "mobile",
        pictures: [picture],
        imagesrc: picture.url,
        older_versions: [cleanOlder],
      }),
    );
    expect(saved.versions).toEqual([
      { ...version, layout: "mobile", pictures: [picture] },
      cleanOlder,
    ]);
  });

  test.each(Object.entries(saves))("%s reports a refusal by the database", async (_, save) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const query = {
      insert: () => query,
      update: () => query,
      eq: () => query,
      select: () => query,
      single: async () => ({ data: null, error: { message: "no connection" } }),
    };
    from.mockReturnValue(query);

    await expect(save(input)).rejects.toThrow("no connection");
  });
});
