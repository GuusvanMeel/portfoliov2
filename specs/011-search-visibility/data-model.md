# Data Model: Better Visibility in Search Engines

No change of the database. Everything below is made from data that exists.

## Readable text of a project

Made on the server for every visible project, in the order of the desktop icons.

| Part        | From                              | When it is missing              |
| ----------- | --------------------------------- | ------------------------------- |
| Heading     | `project.title`                   | Always there                    |
| Description | `project.versions[0].description` | The paragraph is left out       |
| Techniques  | `project.versions[0].tags`        | The label and list are left out |

- Older versions, pictures, the duration and the link to the source are not in it.
- Without visible projects the whole part is left out.

## Page

| Page                | May be listed | Title                                         | Description | Own address | Preview | Counted |
| ------------------- | ------------- | --------------------------------------------- | ----------- | ----------- | ------- | ------- |
| `/`                 | yes           | Guus van Meel \| Software Developer Portfolio | yes         | yes         | yes     | yes     |
| `/login`            | no            | Admin login \| Guus van Meel                  | its own     | its own     | no      | no      |
| `/admin`            | no            | Admin – Projects \| Guus van Meel             | its own     | its own     | no      | no      |
| any unknown address | no            | Page not found \| Guus van Meel               | no          | no          | no      | no      |

## Date of the last change

`lastChangeOf(projects)` gives the latest valid `updatedAt`, or nothing.

| Event                                      | Effect on `updated_at`       |
| ------------------------------------------ | ---------------------------- |
| Project created or saved                   | Set to now (exists)          |
| Project shown or hidden                    | Set to now (**new**)         |
| Project deleted                            | Gone; the date can move back |
| Database not reachable, no visible project | No date in the list of pages |

## Person

| Field      | Value               | From                                            |
| ---------- | ------------------- | ----------------------------------------------- |
| Name       | Guus van Meel       | `messages.site.author`                          |
| Profession | Software Developer  | `messages.site.profession` (new)                |
| Address    | address of the site | `siteUrl`                                       |
| Profiles   | GitHub, LinkedIn    | `publicProfiles` in `config/site.ts` (new list) |

Never: e-mail address, phone number, home address. A profile without a known address is not in the list.

## Error window

No state. Style: the `theme` cookie, or the default style. One action: go to the desktop.
