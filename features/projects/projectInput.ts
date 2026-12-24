import { findPictureProblem, type PictureProblem } from "@/features/images/pictureAddress";
import {
  projectLayouts,
  type ProjectInputData,
  type ProjectLayout,
  type ProjectPicture,
  type ProjectVersion,
} from "@/features/projects/types";
import { cleanVersionName, findNameProblems } from "@/features/projects/versionNames";

/** One entry per picture, in the same order; null when the address can be used. */
export type PictureProblems = (PictureProblem | null)[];

export function cleanPictures(pictures: ProjectPicture[]): ProjectPicture[] {
  return pictures.map(({ url, description }) => ({
    url: url.trim(),
    description: description.trim(),
  }));
}

export function findPictureProblems(pictures: ProjectPicture[]): PictureProblems {
  return pictures.map(({ url }) => findPictureProblem(url));
}

const isText = (value: unknown): value is string => typeof value === "string";

function isLayout(value: unknown): value is ProjectLayout {
  return projectLayouts.some((layout) => layout === value);
}

function isPicture(value: unknown): value is ProjectPicture {
  const picture = value as Partial<ProjectPicture> | null | undefined;
  return isText(picture?.url) && isText(picture.description);
}

function checkVersion(version: ProjectVersion, name: string): ProjectVersion {
  if (typeof version !== "object" || version === null) throw new Error(`${name}: not a version`);

  const { description, tags, duration, layout, githubLink } = version;
  if (![version.name, description, duration, githubLink].every(isText)) {
    throw new Error(`${name}: a text field is not a text`);
  }
  if (!Array.isArray(tags) || !tags.every(isText)) {
    throw new Error(`${name}: tags must be a list of texts`);
  }
  if (!isLayout(layout)) throw new Error(`${name}: unknown layout`);
  if (!Array.isArray(version.pictures)) throw new Error(`${name}: pictures must be a list`);

  version.pictures.forEach((picture, index) => {
    if (!isPicture(picture)) throw new Error(`${name}, picture ${index + 1}: not a picture`);
  });

  const pictures = cleanPictures(version.pictures);
  findPictureProblems(pictures).forEach((problem, index) => {
    if (problem) throw new Error(`${name}, picture ${index + 1}: ${problem}`);
  });

  return {
    name: cleanVersionName(version.name),
    description,
    tags,
    duration,
    layout,
    pictures,
    githubLink,
  };
}

/**
 * Used by the server actions, which can be called without the form. Returns the input with clean
 * names and pictures and without unknown fields, or throws when something is not acceptable.
 */
export function checkProjectInput({
  title,
  isVisible,
  versions,
}: ProjectInputData): ProjectInputData {
  if (!isText(title)) throw new Error("The project title must be a text");
  if (typeof isVisible !== "boolean") throw new Error("The visibility must be true or false");
  if (!Array.isArray(versions) || versions.length === 0) {
    throw new Error("A project needs a list with at least one version");
  }

  const checked = versions.map((version, index) => checkVersion(version, `Version ${index + 1}`));
  findNameProblems(checked.map(({ name }) => name)).forEach((problem, index) => {
    if (problem) throw new Error(`Version ${index + 1}: name ${problem}`);
  });

  return { title, isVisible, versions: checked };
}
