# Data Model: Project Layouts and Pictures

## `projects` (two columns added)

| Column     | Type    | Rules                                                                             |
| ---------- | ------- | --------------------------------------------------------------------------------- |
| `layout`   | `text`  | required, default `landscape`, only `landscape`, `block` or `mobile`              |
| `pictures` | `jsonb` | required, default an empty list, must be a list; each item `{ url, description }` |
| `imagesrc` | `text`  | unchanged column; from now on always the `url` of the first picture, or empty     |

- All other columns, and the access rules, stay as they are.
- Migration `supabase/migrations/0002_project_layout_and_pictures.sql`; see the
  [database contract](./contracts/database-change.md).

## App types (`features/projects/types.ts`)

```ts
const projectLayouts = ["landscape", "block", "mobile"] as const;
type ProjectLayout = (typeof projectLayouts)[number];

type ProjectPicture = { url: string; description: string }; // description may be empty
```

| Type               | Change                                            |
| ------------------ | ------------------------------------------------- |
| `Project`          | `layout` and `pictures` added, `imageSrc` removed |
| `DisplayProject`   | the same                                          |
| `ProjectInputData` | the same                                          |
| `ProjectRow`       | `layout` and `pictures` added; `imagesrc` stays   |

- The cover is `pictures[0]`; there is no separate field for it.
- Mappers: row → app fills in `landscape` and an empty list when a value is missing. App → row also writes
  `imagesrc`.

## Rules for input

Checked by one function, in the form and in the server action.

| Input                                                      | Result                                         |
| ---------------------------------------------------------- | ---------------------------------------------- |
| spaces around an address or description                    | removed                                        |
| empty address                                              | problem `empty`                                |
| not a web address, or not `https`                          | problem `invalid`                              |
| host not in `pictureHosts()`, or a port or user name in it | problem `notAllowed`                           |
| unknown layout, or pictures that are not a list            | refused (server only; the form cannot send it) |
| the same address twice, or a picture that does not load    | accepted                                       |

## WindowState (one field added)

| Field          | Type     | Rules                                                                    |
| -------------- | -------- | ------------------------------------------------------------------------ |
| `pictureIndex` | `number` | 0 when the window opens; kept by minimize, focus and move; gone on close |

New action `{ type: "show-picture"; id: string; index: number }`. It changes only that window, and not the
active window or the stacking order.

## State of a picture in the window

| From    | Event                  | To                                  |
| ------- | ---------------------- | ----------------------------------- |
| loading | file is there          | ready                               |
| loading | file cannot be loaded  | failed: message in the picture area |
| –       | address is not allowed | failed at once, nothing is loaded   |

A GIF that is ready and shown is also **playing** or **stopped**:

| Moment                          | State                                            |
| ------------------------------- | ------------------------------------------------ |
| it becomes the current picture  | playing; stopped with less motion                |
| play/stop button                | the other one; playing starts at the beginning   |
| another picture becomes current | stopped; the next visit starts as the first time |

## Project form draft

| Part       | Content                                                                                  |
| ---------- | ---------------------------------------------------------------------------------------- |
| fields     | title, description, tags (as typed), duration, GitHub link, visibility                   |
| `layout`   | one of the three                                                                         |
| `pictures` | list of `{ key, url, description }`; `key` is only used in the form                      |
| problems   | per picture `key`: `empty`, `invalid` or `notAllowed`; cleared when that address changes |
| changed    | true when anything except the keys differs from the start                                |

## Seed (test database)

| Project                | Visible | Layout    | Pictures                                                                |
| ---------------------- | ------- | --------- | ----------------------------------------------------------------------- |
| Seed Visible Project A | yes     | landscape | one, wide                                                               |
| Seed Visible Project B | yes     | block     | four: wide with a description, GIF, tall, smaller than the picture area |
| Seed Visible Project C | yes     | mobile    | one, tall                                                               |
| Seed Without Pictures  | yes     | landscape | none                                                                    |
| Seed Hidden Project    | no      | landscape | one, wide                                                               |

`SeedProjectRow` gets both columns; `imagesrc` is filled with the cover, as the app does.
