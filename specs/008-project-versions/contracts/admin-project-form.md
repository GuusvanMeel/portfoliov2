# Contract: Project Form and Admin List

The admin panel has no keyboard requirements (constitution 1.4.0). What the picture list already does with the focus
stays, and the cursor goes to a wrong field to show where the mistake is.

## What the form shows

1. Title and visibility, once.
2. **Versions**, newest on top. Per version:
   - its name, or "Version without a name", as a button that opens it; the open one is marked;
   - "Newest: visitors see this first" on the first one;
   - the number of problems after a refused save, if any;
   - move up, move down, make a copy, remove. The names of these buttons contain the name of the version, or its
     place in the list when it has none.
3. "Add empty version" above the list.
4. The fields of the open version: name, description, tags, time spent, layout, pictures, source link.
5. One save button.

With one version, "remove", "move up" and "move down" are disabled.

## Modules

```ts
// features/projects/versionNames.ts
const maxVersionNameLength = 30;
type NameProblem = "empty" | "tooLong" | "taken";
/** One entry per name, in the same order. */
function findNameProblems(names: string[]): (NameProblem | null)[];

// features/projects/projectDraft.ts — pure functions, no React
createDraft(project: Project | null): ProjectDraft
addEmptyVersion(draft) / copyVersion(draft, key) / moveVersion(draft, key, direction) /
removeVersion(draft, key) / changeVersion(draft, key, change)
addPicture(draft, versionKey) / changePicture, movePicture, removePicture // by the key of the picture
toInput(draft): ProjectInputData
hasSameContent(one, other): boolean
findProblems(draft): Map<VersionKey, VersionProblems>
keepOpenProblems(problems, before, after): DraftProblems // what is left after a change
findEmptyVersions(draft): DraftVersion[] // only with two or more versions

// features/projects/useProjectForm.ts
// Holds the draft, the open version, the problems and saving. The picture functions of today work on
// the open version.
submit(confirmEmpty: (versions: DraftVersion[]) => boolean): WrongField | null

// features/projects/projectInput.ts
checkProjectInput(input): ProjectInputData // cleans, or throws with the version and the rule
```

## Saving

| Step | Situation                                 | What happens                                                                         |
| ---- | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| 1    | no title                                  | the browser points at the field, as today                                            |
| 2    | wrong name or picture address in versions | nothing is sent; topmost wrong version opens, cursor in its first wrong field        |
| 3    | empty version next to others              | one question with the names; no → nothing is sent, the topmost empty version opens  |
| 4    | server refuses or connection fails        | the general message of today; everything stays                                       |
| 5    | saved                                     | the form closes; list and grid show the new data                                     |

The message of a picture address disappears when that address changes. The message of a name disappears when the name
is right: names are checked again for all versions that have a message, because changing one name can solve two.

## Components (`app/admin/_components/`)

| Component           | Role                                                                     |
| ------------------- | ------------------------------------------------------------------------ |
| `ProjectFormDialog` | dialog, shared fields, save button, questions about discarding and empty versions |
| `VersionListField`  | **new**: the list, adding, copying, moving, removing with confirmation   |
| `VersionFields`     | **new**: the fields of the open version, with `PictureListField`         |
| `ProjectListItem`   | "3 versions" with two or more; picture, text, tags and link of `versions[0]` |

## Texts (`content/en.ts`, `admin.form` and `admin.item`)

| Use                   | Text                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------- |
| Name empty            | "Give this version a name. It is needed when there are more versions."                      |
| Name too long         | "This name is too long. Use at most 30 characters."                                         |
| Name taken            | "Another version has this name too."                                                        |
| Remove                | "Remove {name}? Its text and pictures are gone after saving."                               |
| Save an empty version | "{names} has no description and no pictures. Visitors of a visible project will see it. Save anyway?" |
| Admin list            | "{n} versions"                                                                              |

## Page markers for tests

`version-item`, `version-open`, `version-up`, `version-down`, `version-copy`, `version-remove`, `version-add`,
`version-newest`, `version-problems`, `version-name`, `version-name-problem`, and `version-count` in the admin list. The
fields keep the names the tests use today (`title`, `description`, `tags`, …).
