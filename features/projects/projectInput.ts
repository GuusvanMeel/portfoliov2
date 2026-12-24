import { findPictureProblem, type PictureProblem } from "@/features/images/pictureAddress";
import {
  projectLayouts,
  type ProjectInputData,
  type ProjectLayout,
  type ProjectPicture,
} from "@/features/projects/types";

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

function isLayout(value: unknown): value is ProjectLayout {
  return projectLayouts.some((layout) => layout === value);
}

function isPicture(value: unknown): value is ProjectPicture {
  const picture = value as Partial<ProjectPicture> | null | undefined;
  return typeof picture?.url === "string" && typeof picture.description === "string";
}

/**
 * Used by the server actions, which can be called without the form. Returns the input with clean
 * pictures, or throws when the layout or a picture is not acceptable.
 */
export function checkProjectInput(input: ProjectInputData): ProjectInputData {
  if (!isLayout(input.layout)) throw new Error("Unknown project layout");
  if (!Array.isArray(input.pictures)) throw new Error("Project pictures must be a list");

  input.pictures.forEach((picture, index) => {
    if (!isPicture(picture)) throw new Error(`Picture ${index + 1}: not a picture`);
  });

  const pictures = cleanPictures(input.pictures);
  findPictureProblems(pictures).forEach((problem, index) => {
    if (problem) throw new Error(`Picture ${index + 1}: ${problem}`);
  });

  return { ...input, pictures };
}
