// Seed data for the test database. Runs in plain Node (reset script) and in Cypress, so it uses
// no `@/` imports. Tests refer to these titles instead of guessing what the database contains.

import type {
  ProjectLayout,
  ProjectPicture,
  ProjectVersion,
} from "../../features/projects/types.ts";

export type SeedProjectRow = {
  title: string;
  description: string;
  desktop_icon_src: string;
  tags: string[];
  is_visible: boolean;
  duration: string;
  layout: ProjectLayout;
  pictures: ProjectPicture[];
  imagesrc: string;
  Github_Link: string;
  version_name: string;
  older_versions: ProjectVersion[];
};

const uploads = "https://res.cloudinary.com/dnfdgzek3/image/upload";
const screenshot = "v1776412550/Screenshot_2026-04-17_095441_nalrgu.png";

const wide = `${uploads}/${screenshot}`;
const tall = `${uploads}/w_300,h_600,c_fill/${screenshot}`;
/** Smaller than the space for a picture in every layout. */
const small = `${uploads}/w_96,h_64,c_fill/${screenshot}`;
const gif = "https://res.cloudinary.com/demo/image/upload/w_160/bored_animation.gif";

// Every row fills in both columns for versions, because all rows are inserted at once.
const oneVersion = { version_name: "", older_versions: [] };

const source = "https://github.com/GuusvanMeel/portfoliov2";

/** As large as the project window has to be able to show without scrolling as a whole. */
const manyTags = [..."abcdefghijkl"].map((letter) => `fifteen-chars-${letter}`);
const longText = "This description is much longer than its box. ".repeat(90).trim();

/** Names of exactly 30 characters, so ten of them never fit in the window. */
const longName = (number: number) =>
  `Version ${String(number).padStart(2, "0")} with a longish name`;

/** The picture columns of a project. As in the app, `imagesrc` is the address of the cover. */
function withPictures(...pictures: ProjectPicture[]) {
  return { pictures, imagesrc: pictures[0]?.url ?? "" };
}

export const seedProjects = {
  visibleA: {
    title: "Seed Visible Project A",
    description: "First visible seed project. Opens as a window from its desktop icon.",
    desktop_icon_src: wide,
    tags: ["seed-tag-a", "typescript"],
    is_visible: true,
    duration: "2 weeks",
    layout: "landscape",
    ...withPictures({ url: wide, description: "" }),
    Github_Link: source,
    ...oneVersion,
  },
  visibleB: {
    title: "Seed Visible Project B",
    description: "Second visible seed project. Used by the admin edit and visibility tests.",
    desktop_icon_src: wide,
    tags: ["seed-tag-b", "react"],
    is_visible: true,
    duration: "1 month",
    layout: "block",
    ...withPictures(
      { url: wide, description: "The seed screenshot in its own shape" },
      { url: gif, description: "" },
      { url: tall, description: "" },
      { url: small, description: "" },
    ),
    Github_Link: source,
    ...oneVersion,
  },
  visibleC: {
    title: "Seed Visible Project C",
    description: "Third visible seed project. Shows a tall picture in the mobile layout.",
    desktop_icon_src: wide,
    tags: ["seed-tag-c", "mobile"],
    is_visible: true,
    duration: "3 weeks",
    layout: "mobile",
    ...withPictures({ url: tall, description: "" }),
    Github_Link: source,
    ...oneVersion,
  },
  withoutPictures: {
    title: "Seed Without Pictures",
    description: "Visible seed project without pictures. Shows only text.",
    desktop_icon_src: wide,
    tags: ["seed-tag-text"],
    is_visible: true,
    duration: "1 day",
    layout: "landscape",
    ...withPictures(),
    Github_Link: source,
    ...oneVersion,
  },
  versions: {
    title: "Seed Versions Project",
    description: `Newest seed version, with a grid of pictures. ${longText}`,
    desktop_icon_src: wide,
    tags: ["seed-tag-v3", "react"],
    is_visible: true,
    duration: "3 months",
    layout: "block",
    ...withPictures(
      { url: small, description: "The newest seed version" },
      { url: gif, description: "" },
    ),
    Github_Link: `${source}/tree/v3`,
    version_name: "v3",
    older_versions: [
      {
        name: "2024 redesign",
        description: "Second seed version. It has no pictures.",
        tags: ["seed-tag-v2"],
        duration: "2 months",
        layout: "landscape",
        pictures: [],
        githubLink: `${source}/tree/v2`,
      },
      {
        name: "v1",
        description: "First seed version, a phone app.",
        tags: ["seed-tag-v1", "mobile"],
        duration: "1 month",
        layout: "mobile",
        pictures: [{ url: tall, description: "The first seed version" }],
        githubLink: `${source}/tree/v1`,
      },
    ],
  },
  manyVersions: {
    title: "Seed Many Versions With Quite Long Names",
    description: longText,
    desktop_icon_src: wide,
    tags: manyTags,
    is_visible: true,
    duration: "10 months",
    layout: "block",
    ...withPictures({ url: wide, description: "" }, { url: tall, description: "" }),
    Github_Link: source,
    version_name: longName(10),
    older_versions: [
      {
        layout: "mobile",
        pictures: [
          { url: tall, description: "" },
          { url: wide, description: "" },
        ],
      },
      {
        layout: "landscape",
        pictures: [
          { url: wide, description: "" },
          { url: tall, description: "" },
        ],
      },
      { layout: "landscape", pictures: [] },
      ...Array.from({ length: 6 }, () => null),
    ].map((large, index) => ({
      name: longName(9 - index),
      description: large ? longText : `Seed version ${9 - index}.`,
      tags: large ? manyTags : [],
      duration: "1 month",
      layout: "landscape",
      pictures: [],
      githubLink: source,
      ...(large as Partial<ProjectVersion> | null),
    })),
  },
  hidden: {
    title: "Seed Hidden Project",
    description: "Hidden seed project. Must never appear on the desktop.",
    desktop_icon_src: wide,
    tags: ["seed-tag-hidden"],
    is_visible: false,
    duration: "3 days",
    layout: "landscape",
    ...withPictures({ url: wide, description: "Picture of the hidden seed project" }),
    Github_Link: source,
    version_name: "Hidden v2",
    older_versions: [
      {
        name: "Hidden v1",
        description: "Older version of the hidden seed project.",
        tags: ["seed-tag-hidden-v1"],
        duration: "4 days",
        layout: "block",
        pictures: [{ url: tall, description: "Older picture of the hidden seed project" }],
        githubLink: source,
      },
    ],
  },
} satisfies Record<string, SeedProjectRow>;

export const seedProjectRows: SeedProjectRow[] = Object.values(seedProjects);
