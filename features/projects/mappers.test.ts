import { describe, expect, test } from "vitest";
import {
  completeVersion,
  mapProjectRowToProject,
  mapProjectToDisplayProject,
  mapUpdateProjectInputToRow,
} from "@/features/projects/mappers";
import { testVersion } from "@/features/projects/projectTestHelpers";
import type { ProjectInputData, ProjectRow, ProjectVersion } from "@/features/projects/types";

const pictures = [
  { url: "https://res.cloudinary.com/demo/image/upload/v1/portfolio.png", description: "Desktop" },
  { url: "https://res.cloudinary.com/demo/image/upload/v1/menu.gif", description: "" },
];

const older = testVersion({ name: "v1", description: "The first one", layout: "block" });

const row: ProjectRow = {
  id: 7,
  title: "Portfolio",
  desktop_icon_src: "icons/portfolio.png",
  is_visible: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-02-01T00:00:00.000Z",
  version_name: "v2",
  description: "A retro desktop portfolio",
  tags: ["Next.js", "TypeScript"],
  duration: "3 months",
  layout: "mobile",
  pictures,
  imagesrc: pictures[0].url,
  Github_Link: "https://github.com/example/portfolio",
  older_versions: [older],
};

const newest: ProjectVersion = {
  name: "v2",
  description: "A retro desktop portfolio",
  tags: ["Next.js", "TypeScript"],
  duration: "3 months",
  layout: "mobile",
  pictures,
  githubLink: "https://github.com/example/portfolio",
};

describe("mapProjectRowToProject", () => {
  test("reads the newest version from the old columns and puts the older ones after it", () => {
    expect(mapProjectRowToProject(row)).toEqual({
      id: 7,
      title: "Portfolio",
      desktopIconSrc: "icons/portfolio.png",
      isVisible: true,
      updatedAt: "2026-02-01T00:00:00.000Z",
      versions: [newest, older],
    });
  });

  test("gives one version without a name when the database does not know versions yet", () => {
    const { version_name, older_versions, ...oldRow } = row;
    expect([version_name, older_versions.length]).toEqual(["v2", 1]);

    const expected = [{ ...newest, name: "" }];
    expect(mapProjectRowToProject(oldRow as ProjectRow).versions).toEqual(expected);
    const emptyRow = { ...row, version_name: null, older_versions: null } as unknown as ProjectRow;
    expect(mapProjectRowToProject(emptyRow).versions).toEqual(expected);
  });

  test("turns everything that is empty in the database into an empty value of its type", () => {
    const emptyRow = {
      ...row,
      version_name: "",
      description: null,
      tags: null,
      duration: null,
      layout: null,
      pictures: null,
      Github_Link: null,
      older_versions: [{ name: "v1" }],
    } as unknown as ProjectRow;
    const empty = {
      name: "",
      description: "",
      tags: [],
      duration: "",
      layout: "landscape",
      pictures: [],
      githubLink: "",
    };

    expect(mapProjectRowToProject(emptyRow).versions).toEqual([empty, { ...empty, name: "v1" }]);
    expect(completeVersion({})).toEqual(empty);
  });
});

describe("mapUpdateProjectInputToRow", () => {
  const input: ProjectInputData = {
    title: "Portfolio",
    isVisible: false,
    versions: [newest, older],
  };

  test("puts the newest version in the old columns and the others in the list", () => {
    expect(mapUpdateProjectInputToRow(input)).toEqual({
      title: "Portfolio",
      is_visible: false,
      updated_at: expect.any(String),
      version_name: "v2",
      description: "A retro desktop portfolio",
      tags: ["Next.js", "TypeScript"],
      duration: "3 months",
      layout: "mobile",
      pictures,
      imagesrc: pictures[0].url,
      Github_Link: "https://github.com/example/portfolio",
      older_versions: [older],
    });
  });

  test("keeps the old picture field equal to the cover of the newest version", () => {
    const withoutPictures = { ...newest, pictures: [] };
    const withPictures = { ...older, pictures };

    const { imagesrc } = mapUpdateProjectInputToRow({
      ...input,
      versions: [withoutPictures, withPictures],
    });
    expect(imagesrc).toBe("");
  });

  test("gives the same versions after writing and reading", () => {
    const written = { ...row, ...mapUpdateProjectInputToRow(input) };
    expect(mapProjectRowToProject(written).versions).toEqual([newest, older]);
  });

  test("sets updated_at to an ISO timestamp", () => {
    const { updated_at } = mapUpdateProjectInputToRow(input);
    expect(new Date(updated_at).toISOString()).toBe(updated_at);
  });
});

describe("mapProjectToDisplayProject", () => {
  test("keeps only the public fields", () => {
    expect(mapProjectToDisplayProject(mapProjectRowToProject(row))).toEqual({
      id: 7,
      title: "Portfolio",
      desktopIconSrc: "icons/portfolio.png",
      versions: [newest, older],
    });
  });
});
