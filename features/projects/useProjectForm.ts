"use client";

import { useState, useTransition } from "react";
import { createProject, updateProject } from "@/features/projects/actions";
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
  type Direction,
  type DraftProblems,
  type DraftVersion,
  type PictureKey,
  type ProjectDraft,
  type VersionKey,
} from "@/features/projects/projectDraft";
import type { Project, ProjectPicture } from "@/features/projects/types";

/** The field of the open version that has to be changed before the project can be saved. */
export type WrongField = { field: "name" | "description" } | { field: "picture"; key: PictureKey };

type FormState = {
  draft: ProjectDraft;
  /** The version whose fields are shown. */
  openKey: VersionKey;
  problems: DraftProblems;
};

const noProblems: DraftProblems = new Map();

/** The version to show after a change: the same one, or what is now in its place, or above it. */
function keepOpen(openKey: VersionKey, before: ProjectDraft, after: ProjectDraft): VersionKey {
  if (after.versions.some(({ key }) => key === openKey)) return openKey;

  const place = before.versions.findIndex(({ key }) => key === openKey);
  return after.versions[Math.min(place, after.versions.length - 1)].key;
}

/** Everything the admin types in the project form, and saving it. A new project when `project` is null. */
export function useProjectForm(project: Project | null, onSaved: (saved: Project) => void) {
  const [firstDraft] = useState(() => createDraft(project));
  const [{ draft, openKey, problems }, setState] = useState<FormState>(() => ({
    draft: firstDraft,
    openKey: firstDraft.versions[0].key,
    problems: noProblems,
  }));
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function change(update: (draft: ProjectDraft, openKey: VersionKey) => ProjectDraft) {
    setState((current) => {
      const next = update(current.draft, current.openKey);
      return {
        draft: next,
        openKey: keepOpen(current.openKey, current.draft, next),
        problems: keepOpenProblems(current.problems, current.draft, next),
      };
    });
  }

  const showVersion = (key: VersionKey) => setState((current) => ({ ...current, openKey: key }));

  /** Adds an empty version, or a copy of a version, and shows it. */
  function addVersion(original?: VersionKey) {
    change((current) =>
      original === undefined ? addEmptyVersion(current) : copyVersion(current, original),
    );
    setState((current) => ({ ...current, openKey: current.draft.versions[0].key }));
  }

  /**
   * Saves the project. Refused when something is wrong, or when `confirmEmpty` answers no for the
   * versions without a text and pictures: then the topmost of those versions opens, and the field
   * that needs attention is returned.
   */
  function submit(confirmEmpty: (versions: DraftVersion[]) => boolean): WrongField | null {
    const found = findProblems(draft);
    setSaveFailed(false);
    setState((current) => ({ ...current, problems: found }));

    const wrong = draft.versions.find(({ key }) => found.has(key));
    if (wrong) {
      showVersion(wrong.key);
      const { name, pictures } = found.get(wrong.key)!;
      if (name) return { field: "name" };
      return { field: "picture", key: wrong.pictures.find(({ key }) => pictures[key])!.key };
    }

    const empty = findEmptyVersions(draft);
    if (empty.length > 0 && !confirmEmpty(empty)) {
      showVersion(empty[0].key);
      return { field: "description" };
    }

    const input = toInput(draft);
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
    openVersion: draft.versions.find(({ key }) => key === openKey)!,
    problems,
    isChanged: !hasSameContent(draft, firstDraft),
    isSaving,
    saveFailed,

    changeProject: (fields: Partial<Pick<ProjectDraft, "title" | "isVisible">>) =>
      change((current) => ({ ...current, ...fields })),

    showVersion,
    addVersion,
    moveVersion: (key: VersionKey, direction: Direction) =>
      change((current) => moveVersion(current, key, direction)),
    removeVersion: (key: VersionKey) => change((current) => removeVersion(current, key)),

    changeOpenVersion: (fields: Partial<Omit<DraftVersion, "key" | "pictures">>) =>
      change((current, open) => changeVersion(current, open, fields)),

    /** Adds an empty picture to the open version and returns its key. */
    addPicture(): PictureKey {
      change(addPicture);
      return draft.nextKey;
    },
    changePicture: (key: PictureKey, fields: Partial<ProjectPicture>) =>
      change((current) => changePicture(current, key, fields)),
    movePicture: (key: PictureKey, direction: Direction) =>
      change((current) => movePicture(current, key, direction)),
    removePicture: (key: PictureKey) => change((current) => removePicture(current, key)),

    submit,
  };
}
