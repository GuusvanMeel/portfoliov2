// Everything the admin has typed in the project form. Pure functions: each gives a new draft.

import type { PictureProblem } from "@/features/images/pictureAddress";
import { completeVersion } from "@/features/projects/mappers";
import { cleanPictures, findPictureProblems } from "@/features/projects/projectInput";
import type {
  Project,
  ProjectInputData,
  ProjectPicture,
  ProjectVersion,
} from "@/features/projects/types";
import {
  cleanVersionName,
  findNameProblems,
  type NameProblem,
} from "@/features/projects/versionNames";

/** Belongs to the version or picture as long as the form is open, wherever it is in its list. */
export type VersionKey = number;
export type PictureKey = number;

export type Direction = "up" | "down";

export type DraftPicture = ProjectPicture & { key: PictureKey };

/** A version as the admin typed it: the tags are one text. */
type TypedVersion = Omit<ProjectVersion, "tags"> & { tags: string };

export type DraftVersion = Omit<TypedVersion, "pictures"> & {
  key: VersionKey;
  pictures: DraftPicture[];
};

export type ProjectDraft = {
  title: string;
  isVisible: boolean;
  /** Newest first, always at least one. */
  versions: DraftVersion[];
  /** Counts up and is never used twice, also not after removing something. */
  nextKey: number;
};

export type VersionProblems = {
  name?: NameProblem;
  pictures: Partial<Record<PictureKey, PictureProblem>>;
};

/** Only has the versions with a problem. */
export type DraftProblems = ReadonlyMap<VersionKey, VersionProblems>;

const typed = (version: ProjectVersion): TypedVersion => ({
  ...version,
  tags: version.tags.join(", "),
});

/** Adds a version on top, or at the end, and gives it and its pictures their keys. */
function addVersion(
  draft: ProjectDraft,
  version: TypedVersion,
  place: "top" | "end",
): ProjectDraft {
  let { nextKey } = draft;
  const added: DraftVersion = {
    ...version,
    key: nextKey++,
    pictures: version.pictures.map((picture) => ({ ...picture, key: nextKey++ })),
  };
  return {
    ...draft,
    versions: place === "top" ? [added, ...draft.versions] : [...draft.versions, added],
    nextKey,
  };
}

export function createDraft(project: Project | null): ProjectDraft {
  const draft: ProjectDraft = {
    title: project?.title ?? "",
    isVisible: project?.isVisible ?? true,
    versions: [],
    nextKey: 0,
  };

  return (project?.versions ?? [completeVersion({})]).reduce(
    (current, version) => addVersion(current, typed(version), "end"),
    draft,
  );
}

/** A new version is the newest, so it goes on top. */
export const addEmptyVersion = (draft: ProjectDraft) =>
  addVersion(draft, typed(completeVersion({})), "top");

/** Copies what is typed at this moment, without the name. */
export function copyVersion(draft: ProjectDraft, key: VersionKey): ProjectDraft {
  const original = draft.versions.find((version) => version.key === key);
  return original ? addVersion(draft, { ...withoutKeys(original), name: "" }, "top") : draft;
}

function moveItem<Item extends { key: number }>(items: Item[], key: number, direction: Direction) {
  const from = items.findIndex((item) => item.key === key);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= items.length) return items;

  const moved = [...items];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
}

export const moveVersion = (
  draft: ProjectDraft,
  key: VersionKey,
  direction: Direction,
): ProjectDraft => ({ ...draft, versions: moveItem(draft.versions, key, direction) });

/** A project always keeps one version. */
export function removeVersion(draft: ProjectDraft, key: VersionKey): ProjectDraft {
  if (draft.versions.length === 1) return draft;
  return { ...draft, versions: draft.versions.filter((version) => version.key !== key) };
}

export function changeVersion(
  draft: ProjectDraft,
  key: VersionKey,
  change: Partial<Omit<DraftVersion, "key">>,
): ProjectDraft {
  return {
    ...draft,
    versions: draft.versions.map((version) =>
      version.key === key ? { ...version, ...change } : version,
    ),
  };
}

function changePictures(
  draft: ProjectDraft,
  change: (pictures: DraftPicture[]) => DraftPicture[],
  versionKey?: VersionKey,
): ProjectDraft {
  return {
    ...draft,
    versions: draft.versions.map((version) =>
      versionKey === undefined || version.key === versionKey
        ? { ...version, pictures: change(version.pictures) }
        : version,
    ),
  };
}

/** Adds an empty picture at the end of a version. */
export function addPicture(draft: ProjectDraft, versionKey: VersionKey): ProjectDraft {
  const picture = { key: draft.nextKey, url: "", description: "" };
  return {
    ...changePictures(draft, (pictures) => [...pictures, picture], versionKey),
    nextKey: draft.nextKey + 1,
  };
}

// The key of a picture is unique in the whole draft, so these need no version.

export const changePicture = (
  draft: ProjectDraft,
  key: PictureKey,
  change: Partial<ProjectPicture>,
) =>
  changePictures(draft, (pictures) =>
    pictures.map((picture) => (picture.key === key ? { ...picture, ...change } : picture)),
  );

export const movePicture = (draft: ProjectDraft, key: PictureKey, direction: Direction) =>
  changePictures(draft, (pictures) => moveItem(pictures, key, direction));

export const removePicture = (draft: ProjectDraft, key: PictureKey) =>
  changePictures(draft, (pictures) => pictures.filter((picture) => picture.key !== key));

function withoutKeys(version: DraftVersion): TypedVersion {
  const { name, description, tags, duration, layout, pictures, githubLink } = version;
  return {
    name,
    description,
    tags,
    duration,
    layout,
    pictures: pictures.map((picture) => ({ url: picture.url, description: picture.description })),
    githubLink,
  };
}

export function toInput({ title, isVisible, versions }: ProjectDraft): ProjectInputData {
  return {
    title,
    isVisible,
    versions: versions.map((draftVersion) => {
      const version = withoutKeys(draftVersion);
      return {
        ...version,
        name: cleanVersionName(version.name),
        tags: version.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        pictures: cleanPictures(version.pictures),
      };
    }),
  };
}

const contentOf = ({ title, isVisible, versions }: ProjectDraft) =>
  JSON.stringify([title, isVisible, versions.map(withoutKeys)]);

/** Whether two drafts would look the same to the admin. Keys are not part of a project. */
export const hasSameContent = (one: ProjectDraft, other: ProjectDraft) =>
  contentOf(one) === contentOf(other);

export function findProblems(draft: ProjectDraft): DraftProblems {
  const { versions } = toInput(draft);
  const names = findNameProblems(versions.map(({ name }) => name));
  const problems = new Map<VersionKey, VersionProblems>();

  draft.versions.forEach(({ key, pictures }, index) => {
    const found = findPictureProblems(versions[index].pictures);
    const wrong = pictures.flatMap((picture, position) => {
      const problem = found[position];
      return problem ? [[picture.key, problem] as const] : [];
    });
    if (names[index] || wrong.length > 0) {
      problems.set(key, { name: names[index] ?? undefined, pictures: Object.fromEntries(wrong) });
    }
  });
  return problems;
}

const urlsOf = ({ versions }: ProjectDraft) =>
  new Map(versions.flatMap(({ pictures }) => pictures.map(({ key, url }) => [key, url] as const)));

/**
 * The problems that are left when `before` became `after`; new ones only come with the next save.
 * The message of an address goes away when that address changes. Names are checked again, because
 * changing one name can solve two.
 */
export function keepOpenProblems(
  problems: DraftProblems,
  before: ProjectDraft,
  after: ProjectDraft,
): DraftProblems {
  if (problems.size === 0) return problems;

  const [oldUrls, newUrls] = [urlsOf(before), urlsOf(after)];
  const names = findNameProblems(after.versions.map(({ name }) => name));
  const left = new Map<VersionKey, VersionProblems>();

  after.versions.forEach(({ key }, index) => {
    const known = problems.get(key);
    if (!known) return;

    const name = known.name && (names[index] ?? undefined);
    const pictures = Object.entries(known.pictures).filter(([picture]) => {
      const url = newUrls.get(Number(picture));
      return url !== undefined && url === oldUrls.get(Number(picture));
    });
    if (name || pictures.length > 0) {
      left.set(key, { name, pictures: Object.fromEntries(pictures) });
    }
  });
  return left;
}

/** Versions a visitor would open for nothing. The only version of a project is never one of them. */
export function findEmptyVersions({ versions }: ProjectDraft): DraftVersion[] {
  if (versions.length === 1) return [];
  return versions.filter(
    ({ description, pictures }) => description.trim() === "" && pictures.length === 0,
  );
}
