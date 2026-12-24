# Data Model: Project Versions

## Database: `public.projects`

| Column                                                                             | Type                               | Meaning                                                    |
| ---------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------- |
| `title`, `desktop_icon_src`, `is_visible`                                          | unchanged                          | shared by all versions                                     |
| `description`, `tags`, `duration`, `layout`, `pictures`, `Github_Link`, `imagesrc` | unchanged                          | content of the **newest** version (`imagesrc` is its cover) |
| `version_name`                                                                     | **new** `text not null default ''` | name of the newest version; empty when it has none         |
| `older_versions`                                                                   | **new** `jsonb not null default '[]'`, must be a list | the other versions, newest first        |

One entry of `older_versions`:

```json
{
  "name": "v1",
  "description": "…",
  "tags": ["react"],
  "duration": "2 weeks",
  "layout": "mobile",
  "pictures": [{ "url": "https://…", "description": "" }],
  "githubLink": ""
}
```

The access rules of the table do not change and also cover the new columns.

## App types (`features/projects/types.ts`)

```ts
type ProjectVersion = {
  name: string; // may be empty when it is the only one
  description: string;
  tags: string[];
  duration: string;
  layout: ProjectLayout;
  pictures: ProjectPicture[]; // the first one is the cover
  githubLink: string;
};

type Project = {
  id: number;
  title: string;
  desktopIconSrc: string;
  isVisible: boolean;
  updatedAt: string;
  versions: ProjectVersion[]; // newest first, never empty
};

type DisplayProject = Pick<Project, "id" | "title" | "desktopIconSrc" | "versions">;
type ProjectInputData = Pick<Project, "title" | "isVisible" | "versions">;
```

`ProjectRow` gets `version_name` and `older_versions`. The fields of a version disappear from `Project`: there is no
second way to reach the newest one than `versions[0]`.

## Mapping (`features/projects/mappers.ts`)

- **Row → project**: `versions = [the old columns with version_name, ...older_versions]`. Missing values get the
  defaults of today. `description`, `duration` and `Github_Link` may be `null` in the database; that becomes an empty
  text, because the server only accepts texts. A missing `version_name` or `older_versions` counts as empty. A database without the change
  therefore shows every project with one version instead of an error.
- **Input → row**: `versions[0]` goes to the old columns and `version_name`, the rest to `older_versions`. `imagesrc`
  stays the address of the cover of `versions[0]`, as in spec 006.

## Rules

| Rule                                                       | Form                  | Server  | Database  |
| ---------------------------------------------------------- | --------------------- | ------- | --------- |
| At least one version                                       | last one has no remove | refuses | by design |
| Name at most 30 characters, without spaces at the ends     | message               | refuses | –         |
| With two or more versions: a name for each                 | message               | refuses | –         |
| Names differ in more than capitals                         | message at each of them | refuses | –       |
| Known layout                                               | a choice of three     | refuses | newest only |
| Picture addresses as in spec 006                           | message               | refuses | –         |
| Text fields are texts, tags are a list of texts            | by design             | refuses | types of the columns |
| Empty version (no description, no pictures) next to others | question              | allows  | –         |

## Window state (`features/windows/types.ts`)

`WindowState` gets `versionIndex: number`, 0 for every new window.

| Action                        | Effect                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `open`                        | `versionIndex` 0, `pictureIndex` 0                                                     |
| `show-version` (**new**)      | sets `versionIndex` and puts `pictureIndex` at 0; the same version again changes nothing |
| `show-picture`                | unchanged                                                                              |
| `focus`, `move`, `minimize`   | keep both                                                                              |
| `close`                       | both go away with the window                                                           |

## Form draft (`features/projects/projectDraft.ts`)

```ts
type VersionKey = number;
type DraftVersion = Omit<ProjectVersion, "tags" | "pictures"> & {
  key: VersionKey;
  tags: string; // as typed
  pictures: DraftPicture[];
};
type ProjectDraft = {
  title: string;
  isVisible: boolean;
  versions: DraftVersion[];
  nextKey: number;
};

type VersionProblems = {
  name?: "empty" | "tooLong" | "taken";
  pictures: Partial<Record<PictureKey, PictureProblem>>;
};
```

- Keys of versions and pictures come from one counter, `nextKey` in the draft, and are never used again. A copy gets new keys for
  itself and its pictures.
- Whether something changed is decided by comparing the draft without its keys and `nextKey` with the first draft.
