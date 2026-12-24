// Seed data for the test database. Runs in plain Node (reset script) and in Cypress, so it uses
// no `@/` imports. Tests refer to these titles instead of guessing what the database contains.

import type { ProjectLayout, ProjectPicture } from "../../features/projects/types.ts";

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
};

const uploads = "https://res.cloudinary.com/dnfdgzek3/image/upload";
const screenshot = "v1776412550/Screenshot_2026-04-17_095441_nalrgu.png";

const wide = `${uploads}/${screenshot}`;
const tall = `${uploads}/w_300,h_600,c_fill/${screenshot}`;
/** Smaller than the space for a picture in every layout. */
const small = `${uploads}/w_96,h_64,c_fill/${screenshot}`;
const gif = "https://res.cloudinary.com/demo/image/upload/w_160/bored_animation.gif";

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
    Github_Link: "https://github.com/GuusvanMeel/portfoliov2",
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
    Github_Link: "https://github.com/GuusvanMeel/portfoliov2",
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
    Github_Link: "https://github.com/GuusvanMeel/portfoliov2",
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
    Github_Link: "https://github.com/GuusvanMeel/portfoliov2",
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
    Github_Link: "https://github.com/GuusvanMeel/portfoliov2",
  },
} satisfies Record<string, SeedProjectRow>;

export const seedProjectRows: SeedProjectRow[] = Object.values(seedProjects);
