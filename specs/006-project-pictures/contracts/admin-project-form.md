# Contract: Project Form and Server Check

## `features/projects/projectInput.ts`

```ts
type PictureProblems = (PictureProblem | null)[]; // same order as the pictures

function cleanPictures(pictures: ProjectPicture[]): ProjectPicture[]; // removes outer spaces
function findPictureProblems(pictures: ProjectPicture[]): PictureProblems;
/** Used by the server actions. Throws when the layout or a picture is not acceptable. */
function checkProjectInput(input: ProjectInputData): ProjectInputData;
```

`checkProjectInput` keeps only `url` and `description` of each picture, and trusts nothing about their types.

## Server actions (`features/projects/actions.ts`)

`createProject` and `updateProject`, in this order: `requireAdmin()`, `checkProjectInput()`, one write to the
database. A refusal reaches no data. The other actions do not change.

## `features/projects/useProjectForm.ts`

Holds the draft of the [data model](../data-model.md#project-form-draft).

| Function                           | Result                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `setField`, `setLayout`            | changes the draft                                                        |
| `addPicture`                       | empty picture at the end                                                 |
| `changePicture(key, …)`            | address or description; a new address clears the problem of that picture |
| `movePicture(key, "up" \| "down")` | swaps with its neighbour; nothing at the ends                            |
| `removePicture(key)`               | takes it out                                                             |
| `submit`                           | cleans and checks; with problems nothing is sent; otherwise saves        |
| `isChanged`                        | for the question before closing                                          |

After a refused or failed save the draft stays as it is.

## `app/admin/_components/`

- `ProjectFormDialog`: the form; asks `messages.admin.form.confirmDiscard` when it is closed with changes, by Escape or
  the close button. During saving it does not close.
- `PictureListField` and `PictureField`: the list and one picture, with address, description, preview, move up,
  move down and remove. Each has its own CSS module for sizes, spacing and positions (constitution III).
- `ProjectListItem` and `CreateProjectButton` no longer listen to Escape.
- `ProjectListItem` shows `pictures[0]` as the cover.

| Moment          | Focus goes to                                                                    |
| --------------- | -------------------------------------------------------------------------------- |
| picture added   | its address field                                                                |
| picture moved   | the same button; at the end of the list the other move button                    |
| picture removed | remove button of the next picture, else of the previous one, else the add button |
| save refused    | the address field of the first picture with a problem                            |

- Each message is linked to its address field, so a screen reader reads it there.
- Names say which picture is meant, such as "Move picture 2 up".
- The preview only appears for an address without a problem. When it does not load, it shows a warning that
  visitors will not see the picture; saving stays possible.

| Problem      | Message says                                                         |
| ------------ | -------------------------------------------------------------------- |
| `empty`      | fill in an address or remove the picture                             |
| `invalid`    | the address must be complete and start with https://                 |
| `notAllowed` | the site cannot load pictures from there, and which hosts it can use |

## Page markers for tests

| Selector                                                                                                                                             | Meaning                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `[name="layout"]`                                                                                                                                    | the layout choice             |
| `[data-cy="add-picture"]`                                                                                                                            | add button                    |
| `[data-cy="picture-field"]`                                                                                                                          | one picture, in display order |
| in it: `picture-url`, `picture-description`, `picture-up`, `picture-down`, `picture-remove`, `picture-preview`, `picture-warning`, `picture-problem` | its parts                     |

All existing markers of the form stay, except `[name="image"]`.
