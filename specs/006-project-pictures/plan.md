# Implementation Plan: Project Layouts and Pictures

**Branch**: none; built directly on `Development` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/006-project-pictures/spec.md`

## Summary

A project gets a layout and an ordered list of pictures, stored in two new columns of `projects`. The project
window opens in that layout and shows the pictures in a carousel that loads one picture ahead. GIFs can be
stopped and started, and stay still for visitors who ask for less motion. The admin form edits the layout and the
list, checks every address, keeps what was typed and asks before discarding it. The database change only adds, so
the version that is live now keeps working before, during and after it.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 22
**Primary Dependencies**: Next.js 16, React 19, Tailwind CSS 4, `lucide-react`, Supabase — no new dependencies
**Storage**: Supabase PostgreSQL, table `projects`: columns `layout` and `pictures` added, applied by hand; current picture in memory only
**Testing**: Vitest browser project (components, hooks, address check, mappers), Vitest node project (server actions), Cypress E2E, Lighthouse CI
**Target Platform**: Current desktop browsers (Chromium, Firefox, Safari); Vercel; GitHub Actions
**Project Type**: Web application (single Next.js project)
**Performance Goals**: No Lighthouse regression; 0 project pictures loaded with the desktop, at most 2 when a project opens
**Constraints**: Old version works on the changed database; no component branches on a theme name; desktop only; push once
**Scale/Scope**: 4 new components, 3 new hooks, 3 new modules, 1 migration, 3 themes, 5 seed projects, about 25 changed source and test files

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle                    | Status | Notes                                                                                                                 |
| ---------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- |
| I. OS metaphor               | Pass   | Pictures live in the project window; `ProjectApp` gets the current picture as a value and knows nothing about windows |
| II. Themes are data          | Pass   | New field `project.pictureBar`, buttons use `controls.button`; no branch on a theme name                              |
| III. Styling responsibility  | Pass   | Each new component has its own CSS module for layout; appearance stays in the theme                                   |
| IV. Logic separate from view | Pass   | Address check, GIF, form draft and window state live in `features/`; the form dialog is split into three components   |
| V. Server-first data         | Pass   | `requireAdmin` and the input check in both actions; mappers hide `imagesrc` and the JSON column                       |
| VI. Hydration-safe           | Pass   | Windows are drawn in the browser only; the less-motion setting never decides server markup                            |
| VII. English                 | Pass   | All texts in `content/en.ts`; the layout button texts go                                                              |
| VIII. Accessibility/SEO      | Pass   | Real buttons with names, changes are announced, every GIF can be stopped, focus rules in the form                     |
| IX. Testing                  | Pass   | Component, node and E2E tests in this spec; each new or changed E2E test sabotaged and logged                         |
| X. Conventions               | Pass   | Names and `@/` imports as usual; `next.config.ts` uses a relative import, as it runs outside the app                  |
| XI. Keep it simple           | Pass   | No new dependency; one JSON column instead of a table; no GIF player of our own                                       |
| Database constraint          | Pass   | Migration file in the repository; manual step in the spec, the contract, `supabase/README.md` and the pull request    |

**Post-design re-check**: Pass, no violations; Complexity Tracking not needed.

## Design Overview

1. **Data** — `layout` and `pictures` in `projects`; `imagesrc` follows the cover
   ([data model](./data-model.md), research R2 and R3).
2. **Allowed addresses** — one list in `config/pictureHosts.ts`, one check for form and server (R4).
3. **Project window** — `ProjectApp` chooses the layout; `PictureCarousel` has the bar, the keyboard and loading one
   ahead; `ProjectPicture` shows one picture or its message ([contract](./contracts/project-window.md), R5, R6, R9).
4. **GIFs** — `useGif` downloads the file, plays it from the beginning and draws its first image when stopped (R1).
5. **Current picture** — part of the window state, so it survives minimizing (R7).
6. **Admin form** — `useProjectForm` holds the draft; the dialog asks before discarding
   ([contract](./contracts/admin-project-form.md), R8).
7. **Database change** — one file for both databases, with a check ([contract](./contracts/database-change.md)).

## Project Structure

### Documentation (this feature)

```text
specs/006-project-pictures/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/project-window.md
├── contracts/admin-project-form.md
├── contracts/database-change.md
├── checklists/requirements.md
├── tasks.md             # /speckit-tasks
└── verification.md      # during implementation
```

### Source Code (repository root)

```text
supabase/
├── migrations/0002_project_layout_and_pictures.sql   # new
├── seed/projects.ts               # changed: 5 projects, layout and pictures
└── README.md                      # changed: 0002 is for both databases, order and check
config/pictureHosts.ts             # new
next.config.ts                     # changed: uses pictureHosts
features/projects/
├── types.ts, mappers.ts, actions.ts          # changed
├── projectInput.ts                # new: cleaning and checking
├── useProjectForm.ts              # new: draft, problems, changed
└── *.test.ts(x), actions.server.test.ts      # new and changed
features/images/
├── imageUrls.ts                   # changed: windowGif
├── pictureAddress.ts              # new: problems, isGif
├── useGif.ts                      # new
└── *.test.ts(x)                   # new and changed
features/windows/
├── types.ts, windowReducer.ts, useWindowManager.ts, appDefinitions.tsx   # changed: pictureIndex
└── {windowReducer,useWindowManager}.test.ts(x)                           # changed
features/theme/{types.ts,themes/*.ts}         # changed: project.pictureBar
hooks/useReducedMotion.ts          # new
components/
├── ProjectPicture/ProjectPicture.{tsx,module.css,test.tsx}     # new
├── PictureCarousel/PictureCarousel.{tsx,module.css,test.tsx}   # new
├── apps/ProjectApp/ProjectApp.{tsx,module.css,test.tsx}        # changed: no buttons, no-picture form
└── Desktop/Desktop.tsx            # changed: passes showPicture
app/admin/_components/
├── ProjectFormDialog.tsx          # changed: uses the hook, layout choice, question before closing
├── ProjectFormDialog.test.tsx     # new
├── PictureListField.{tsx,module.css}, PictureField.{tsx,module.css}   # new
├── ProjectListItem.tsx, CreateProjectButton.tsx   # changed: cover, no Escape
└── {ProjectListItem,CreateProjectButton}.test.tsx # changed
content/en.ts                      # changed
cypress/
├── fixtures/                      # new: small pictures and a four-colour GIF
├── support/testData.ts            # changed; pictures.ts new
├── e2e/projectPictures.cy.ts, e2e/adminPictures.cy.ts          # new
└── e2e/admin.cy.ts                # changed: picture list instead of one field
.github/workflows/main.yml         # changed: list of tested flows in the summary
README.md, docs/backlog.md         # updated at the end, with issue #51
```

**Structure Decision**: Single Next.js project, following the existing `features/`, `components/` and `app/admin/`
layout.

## Order of Work

1. Migration, seed, types, mappers and address check, with their tests. The maintainer runs the migration on the test
   database.
2. Window: layouts from the project (US1), then the carousel (US2), broken and missing pictures (US6) and GIFs (US5).
3. Admin: draft hook, server check, picture list, question before closing (US3).
4. Try the old version on the changed test database (US4).
5. End-to-end tests with sabotage, WebKit check by hand, Lighthouse, documentation, one push.
6. Release in the order of the spec.

## Needed from the maintainer

- **Before the end-to-end tests and before the push**: run the migration on the test database.
- **Release**: steps 3 to 7 of the [release order](./spec.md#release-order): pause, CSV copy, migration and check on the
  live database, merge, check of the live site.

## Risks

| Risk                                                                                                        | Handling                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| The live table differs from `0001`, because it was made by hand                                             | The read-only comparison comes first; the migration only needs `imagesrc` and stops as a whole on an error                              |
| A project is changed in the old admin panel between the change and the release                              | Pause in the release order; the check finds it                                                                                          |
| Any signed-in Supabase user may write to `projects` directly, past the server check. This rule exists today | Not changed here. The maintainer checks that sign-up is turned off in the live Supabase project; otherwise it is a separate, urgent fix |
| Large GIFs outside Cloudinary make a project slow                                                           | Loaded only when the project is open, one picture ahead; Cloudinary GIFs become a smaller moving WebP file                              |
| GIF behaviour differs in Safari, which the pipeline does not test                                           | The mechanism was measured in WebKit (R1); a check by hand before the push                                                              |
| The rewritten admin form breaks an existing flow                                                            | The existing admin tests stay and only change the picture field                                                                         |
| Cloudinary's demo GIF in the seed disappears                                                                | Only Lighthouse and manual checks load it; tests use fixtures                                                                           |
