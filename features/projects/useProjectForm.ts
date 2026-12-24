"use client";

import { useState, useTransition } from "react";
import type { PictureProblem } from "@/features/images/pictureAddress";
import { createProject, updateProject } from "@/features/projects/actions";
import { cleanPictures, findPictureProblems } from "@/features/projects/projectInput";
import type {
  Project,
  ProjectInputData,
  ProjectLayout,
  ProjectPicture,
} from "@/features/projects/types";

/** Belongs to the picture as long as the form is open, wherever it is in the list. */
export type PictureKey = number;
export type DraftPicture = ProjectPicture & { key: PictureKey };

type TextFields = {
  title: string;
  description: string;
  tags: string; // as typed
  duration: string;
  githubLink: string;
};

export type ProjectDraft = TextFields & {
  isVisible: boolean;
  layout: ProjectLayout;
  pictures: DraftPicture[];
};

function createDraft(project: Project | null): ProjectDraft {
  return {
    title: project?.title ?? "",
    description: project?.description ?? "",
    tags: (project?.tags ?? []).join(", "),
    duration: project?.duration ?? "",
    githubLink: project?.githubLink ?? "",
    isVisible: project?.isVisible ?? true,
    layout: project?.layout ?? "landscape",
    pictures: (project?.pictures ?? []).map((picture, index) => ({ ...picture, key: index })),
  };
}

const withoutKeys = (pictures: DraftPicture[]): ProjectPicture[] =>
  pictures.map(({ url, description }) => ({ url, description }));

/** The draft as text, to see whether something changed. Keys are not part of a project. */
const contentOf = (draft: ProjectDraft) =>
  JSON.stringify({ ...draft, pictures: withoutKeys(draft.pictures) });

function toInput(draft: ProjectDraft): ProjectInputData {
  return {
    ...draft,
    tags: draft.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    pictures: cleanPictures(withoutKeys(draft.pictures)),
  };
}

/** Everything the admin types in the project form, and saving it. A new project when `project` is null. */
export function useProjectForm(project: Project | null, onSaved: (saved: Project) => void) {
  const [draft, setDraft] = useState(() => createDraft(project));
  const [firstContent] = useState(() => contentOf(draft));
  const [nextKey, setNextKey] = useState(draft.pictures.length);
  const [problems, setProblems] = useState<Partial<Record<PictureKey, PictureProblem>>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function setPictures(change: (pictures: DraftPicture[]) => DraftPicture[]) {
    setDraft((current) => ({ ...current, pictures: change(current.pictures) }));
  }

  function setField<Field extends Exclude<keyof ProjectDraft, "pictures">>(
    field: Field,
    value: ProjectDraft[Field],
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  /** Adds an empty picture at the end and returns its key. */
  function addPicture(): PictureKey {
    setNextKey(nextKey + 1);
    setPictures((pictures) => [...pictures, { key: nextKey, url: "", description: "" }]);
    return nextKey;
  }

  function changePicture(key: PictureKey, change: Partial<ProjectPicture>) {
    setPictures((pictures) =>
      pictures.map((picture) => (picture.key === key ? { ...picture, ...change } : picture)),
    );
    if (change.url !== undefined) setProblems((current) => ({ ...current, [key]: undefined }));
  }

  function movePicture(key: PictureKey, direction: "up" | "down") {
    setPictures((pictures) => {
      const from = pictures.findIndex((picture) => picture.key === key);
      const to = direction === "up" ? from - 1 : from + 1;
      if (from < 0 || to < 0 || to >= pictures.length) return pictures;

      const moved = [...pictures];
      [moved[from], moved[to]] = [moved[to], moved[from]];
      return moved;
    });
  }

  function removePicture(key: PictureKey) {
    setPictures((pictures) => pictures.filter((picture) => picture.key !== key));
  }

  /** Saves the project. Refused when an address is wrong; returns the key of the first such picture. */
  function submit(): PictureKey | null {
    const input = toInput(draft);
    const found = findPictureProblems(input.pictures);

    setSaveFailed(false);
    setProblems(
      Object.fromEntries(draft.pictures.map(({ key }, index) => [key, found[index] ?? undefined])),
    );

    const firstWrong = draft.pictures.find((_, index) => found[index]);
    if (firstWrong) return firstWrong.key;

    startSaving(async () => {
      try {
        onSaved(project ? await updateProject(project.id, input) : await createProject(input));
      } catch (error) {
        console.error("Failed to save project:", error);
        setSaveFailed(true);
      }
    });
    return null;
  }

  return {
    draft,
    problems,
    isChanged: contentOf(draft) !== firstContent,
    isSaving,
    saveFailed,
    setField,
    addPicture,
    changePicture,
    movePicture,
    removePicture,
    submit,
  };
}
