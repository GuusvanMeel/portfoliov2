import { beforeEach, describe, expect, test, vi } from "vitest";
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

const input: ProjectInputData = {
  title: "Title",
  description: "Description",
  tags: [],
  isVisible: true,
  duration: "1 week",
  layout: "landscape",
  pictures: [],
  githubLink: "",
};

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

describe("saving a project checks the layout and the pictures on the server", () => {
  const picture = { url: "https://res.cloudinary.com/demo/image/upload/a.png", description: "A" };
  const saves = {
    createProject: (data: ProjectInputData) => actions.createProject(data),
    updateProject: (data: ProjectInputData) => actions.updateProject(1, data),
  };
  const refusals = {
    "an unknown layout": { layout: "poster" },
    "a wrong address": {
      pictures: [picture, { url: "http://example.com/a.png", description: "" }],
    },
    "an address that is not allowed": {
      pictures: [{ url: "https://example.com/a.png", description: "" }],
    },
    "pictures that are not a list": { pictures: "https://res.cloudinary.com/a.png" },
  };
  const cases = Object.entries(saves).flatMap(([name, save]) =>
    Object.entries(refusals).map(([reason, change]) => ({ name, save, reason, change })),
  );

  beforeEach(() => {
    from.mockReset();
    requireAdmin.mockReset();
  });

  test.each(cases)("$name refuses $reason and touches no data", async ({ save, change }) => {
    const wrongInput = { ...input, ...change } as unknown as ProjectInputData;

    await expect(save(wrongInput)).rejects.toThrow(/layout|picture/i);
    expect(requireAdmin).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
  });

  test.each(Object.entries(saves))("%s checks the admin before the input", async (_, save) => {
    requireAdmin.mockRejectedValue(new Error("Not authorised"));
    const wrongInput = { ...input, layout: "poster" } as unknown as ProjectInputData;

    await expect(save(wrongInput)).rejects.toThrow("Not authorised");
  });

  test.each(Object.entries(saves))("%s writes clean pictures and the cover", async (_, save) => {
    const write = vi.fn();
    const query = {
      insert: (row: unknown) => (write(row), query),
      update: (row: unknown) => (write(row), query),
      eq: () => query,
      select: () => query,
      single: async () => ({ data: { id: 1, ...write.mock.calls[0][0] }, error: null }),
    };
    from.mockReturnValue(query);

    const saved = await save({
      ...input,
      layout: "mobile",
      pictures: [{ url: ` ${picture.url} `, description: " A " }],
    });

    expect(write).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledWith(
      expect.objectContaining({ layout: "mobile", pictures: [picture], imagesrc: picture.url }),
    );
    expect(saved).toMatchObject({ layout: "mobile", pictures: [picture] });
  });
});
