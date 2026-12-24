import { describe, expect, test } from "vitest";
import {
  mapProjectRowToProject,
  mapProjectToDisplayProject,
  mapUpdateProjectInputToRow,
} from "@/features/projects/mappers";
import type { Project, ProjectInputData, ProjectRow } from "@/features/projects/types";

const row: ProjectRow = {
  id: 7,
  title: "Portfolio",
  description: "A retro desktop portfolio",
  desktop_icon_src: "icons/portfolio.png",
  tags: ["Next.js", "TypeScript"],
  is_visible: true,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-02-01T00:00:00.000Z",
  duration: "3 months",
  layout: "mobile",
  pictures: [
    {
      url: "https://res.cloudinary.com/demo/image/upload/v1/portfolio.png",
      description: "The desktop",
    },
    { url: "https://res.cloudinary.com/demo/image/upload/v1/menu.gif", description: "" },
  ],
  imagesrc: "https://res.cloudinary.com/demo/image/upload/v1/portfolio.png",
  Github_Link: "https://github.com/example/portfolio",
};

describe("mapProjectRowToProject", () => {
  test("maps every database column to the app field", () => {
    expect(mapProjectRowToProject(row)).toEqual({
      id: 7,
      title: "Portfolio",
      description: "A retro desktop portfolio",
      layout: "mobile",
      pictures: row.pictures,
      githubLink: "https://github.com/example/portfolio",
      duration: "3 months",
      tags: ["Next.js", "TypeScript"],
      isVisible: true,
      updatedAt: "2026-02-01T00:00:00.000Z",
      desktopIconSrc: "icons/portfolio.png",
    });
  });

  test("starts in landscape without pictures when the database has no values for them", () => {
    const { layout, pictures, ...oldRow } = row;
    expect([layout, pictures.length]).toEqual(["mobile", 2]);

    expect(mapProjectRowToProject(oldRow as ProjectRow)).toMatchObject({
      layout: "landscape",
      pictures: [],
    });
    const emptyRow = { ...row, layout: null, pictures: null } as unknown as ProjectRow;
    expect(mapProjectRowToProject(emptyRow)).toMatchObject({ layout: "landscape", pictures: [] });
  });

  test("turns missing tags into an empty list", () => {
    const withoutTags = { ...row, tags: null } as unknown as ProjectRow;
    expect(mapProjectRowToProject(withoutTags).tags).toEqual([]);
  });
});

describe("mapUpdateProjectInputToRow", () => {
  const input: ProjectInputData = {
    title: "Portfolio",
    description: "A retro desktop portfolio",
    tags: ["Next.js"],
    isVisible: false,
    duration: "3 months",
    layout: "block",
    pictures: [
      { url: "https://example.com/first.png", description: "First" },
      { url: "https://example.com/second.png", description: "" },
    ],
    githubLink: "https://github.com/example/portfolio",
  };

  test("uses the database column names", () => {
    const result = mapUpdateProjectInputToRow(input);
    expect(result).toMatchObject({
      title: "Portfolio",
      description: "A retro desktop portfolio",
      tags: ["Next.js"],
      duration: "3 months",
      layout: "block",
      pictures: input.pictures,
      Github_Link: "https://github.com/example/portfolio",
      is_visible: false,
    });
  });

  test("keeps the old picture field equal to the cover, and empty without pictures", () => {
    expect(mapUpdateProjectInputToRow(input).imagesrc).toBe("https://example.com/first.png");
    expect(mapUpdateProjectInputToRow({ ...input, pictures: [] }).imagesrc).toBe("");
  });

  test("sets updated_at to an ISO timestamp", () => {
    const { updated_at } = mapUpdateProjectInputToRow(input);
    expect(new Date(updated_at).toISOString()).toBe(updated_at);
  });
});

describe("mapProjectToDisplayProject", () => {
  test("keeps only the public fields", () => {
    const project: Project = mapProjectRowToProject(row);
    const display = mapProjectToDisplayProject(project);

    expect(display).not.toHaveProperty("isVisible");
    expect(display).not.toHaveProperty("updatedAt");
    expect(display).toEqual({
      id: 7,
      title: "Portfolio",
      description: "A retro desktop portfolio",
      tags: ["Next.js", "TypeScript"],
      duration: "3 months",
      layout: "mobile",
      pictures: row.pictures,
      githubLink: "https://github.com/example/portfolio",
      desktopIconSrc: "icons/portfolio.png",
    });
  });
});
