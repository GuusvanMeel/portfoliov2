# Implementation Plan: Project Versions

**Branch**: none; built directly on `Development` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/008-project-versions/spec.md`

## Summary

A project gets one or more versions. The newest stays in the columns that hold the project content today; its name and
a list of older versions go into two new columns. So nothing is stored twice, no existing row changes, and the site
that is live now keeps working. The project window shows tabs when there is more than one version, drawn by each
style as its original did. The window keeps its size: the block layout is arranged differently, and only a long
description still scrolls. The admin form edits one version at a time and saves the whole project at once.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 22
**Primary Dependencies**: Next.js 16, React 19, Tailwind CSS 4, `lucide-react`, Supabase — no new dependencies
**Storage**: Supabase PostgreSQL, table `projects`: columns `version_name` and `older_versions` added, applied by hand; chosen version in memory only
**Testing**: Vitest browser project (components, hooks, drafts, mappers), Vitest node project (server actions, style core), Cypress E2E, Lighthouse CI
**Target Platform**: Current desktop browsers (Chromium, Firefox, Safari); Vercel; GitHub Actions
**Project Type**: Web application (single Next.js project)
**Performance Goals**: No Lighthouse score below SC-008; 0 pictures of versions that were not chosen
**Constraints**: Old version of the site works on the changed database; no component checks the name of a style; window of 818 × 628 fits on 1280 × 720; one commit and one push for the whole spec
**Scale/Scope**: 4 new components, 1 new hook, 2 new modules, 1 migration, 5 styles, 7 seed projects, about 45 changed source and test files

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design. Constitution 1.4.0._

| Principle                    | Status | Notes                                                                                                                |
| ---------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| I. OS metaphor               | Pass   | Tabs inside the project window; `ProjectApp` gets the chosen version as a value and knows nothing about windows       |
| II. Themes are data          | Pass   | New group `versions` and five metrics; the place of the tabs is a metric, not a check on a name                      |
| III. Styling responsibility  | Pass   | Each new component has its own CSS module; looks are in the definitions                                              |
| IV. Logic separate from view | Pass   | Draft functions, name rules, window state and row scrolling are modules or hooks; `ProjectApp` is split               |
| V. Server-first data         | Pass   | `requireAdmin` and `checkProjectInput` in both actions; mappers hide the two shapes of storage                       |
| VI. Hydration-safe           | Pass   | Windows are drawn in the browser only; nothing new is remembered between visits                                      |
| VII. English                 | Pass   | All texts in `content/en.ts`                                                                                         |
| VIII. Accessibility/SEO      | Pass   | Tab roles, one Tab stop, focus stays visible; the admin panel gets no keyboard work, only the cursor in a wrong field |
| IX. Testing                  | Pass   | Component, node and E2E tests in this spec; each new or changed E2E test sabotaged and logged. SonarQube has no requirements until F-14 (#52) |
| X. Conventions               | Pass   | Names and `@/` imports as usual                                                                                      |
| XI. Keep it simple           | Pass   | No new dependency; two columns instead of a table; no copy of the newest version                                     |
| Database constraint          | Pass   | Migration file in the repository; manual step in the spec, the contract, `supabase/README.md` and the pull request   |
| Workflow                     | Pass   | One commit and one push when everything is finished and checked                                                      |

**Post-design re-check**: Pass, no violations; Complexity Tracking not needed.

## Design Overview

1. **Data** — newest version in the old columns, older ones in a JSON list
   ([data model](./data-model.md), [contract](./contracts/database-change.md), research R1).
2. **Project window** — `ProjectApp` shows `VersionTabs` around `ProjectVersion`, or only `ProjectVersion`
   ([contract](./contracts/project-window.md), R2, R5).
3. **Nothing scrolls** — the description takes the height that is left; in the block layout the tags, time and link
   move next to the picture (R4). This also repairs the block layout of today, which already scrolls.
4. **Too many names** — `useRowScroll` moves a row of one line (R6).
5. **Styles** — tabs in all five, with a page below them (R3).
6. **Admin form** — a draft with versions, pure functions for the list, one version open
   ([contract](./contracts/admin-project-form.md), R7, R8).

## Project Structure

### Documentation (this feature)

```text
specs/008-project-versions/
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
├── verification.md      # during implementation
└── pull-request.md      # at the end
```

### Source Code (repository root)

```text
supabase/
├── migrations/0003_project_versions.sql      # new
├── seed/projects.ts                          # changed: 7 projects, versions
└── README.md                                 # changed: 0003, order and check
features/projects/
├── types.ts, mappers.ts, projectInput.ts     # changed
├── versionNames.ts, projectDraft.ts          # new
├── useProjectForm.ts                         # changed: versions, open version
└── *.test.ts(x), actions.server.test.ts      # new and changed
features/windows/
├── types.ts, windowReducer.ts, useWindowManager.ts, appDefinitions.tsx   # changed: versionIndex
└── {windowReducer,useWindowManager}.test.ts(x)                           # changed
features/theme/{types.ts,themes/*.ts}         # changed: versions, metrics
hooks/useRowScroll.{ts,test.tsx}              # new
components/
├── VersionTabs/VersionTabs.{tsx,module.css,test.tsx}        # new
├── ProjectVersion/ProjectVersion.{tsx,module.css,test.tsx}  # new: the layouts, from ProjectApp
├── apps/ProjectApp/ProjectApp.{tsx,module.css,test.tsx}     # changed
└── Desktop/Desktop.tsx                       # changed: passes showVersion
app/admin/_components/
├── ProjectFormDialog.{tsx,test.tsx}          # changed
├── VersionListField.{tsx,module.css}, VersionFields.tsx     # new
├── PictureListField.tsx                      # changed: pictures of the open version
└── ProjectListItem.{tsx,test.tsx}, CreateProjectButton.test.tsx   # changed
content/en.ts                                 # changed
cypress/
├── support/versions.ts                       # new; hover.ts new; admin.ts changed
├── e2e/projectVersions.cy.ts, e2e/adminVersions.cy.ts       # new
└── e2e/projectPictures.cy.ts                # changed: hidden versions
cypress.config.ts                             # changed: public key of the test project, for the hidden versions
.github/workflows/main.yml                    # changed: list of tested flows in the summary
docs/style-core.md, docs/backlog.md, README.md               # changed
```

**Structure Decision**: Single Next.js project, following the existing `features/`, `components/` and `app/admin/`
layout.

## Order of Work

1. **Foundation**: migration, seed, types, mappers, name rules and server check, with their tests. Everything that
   reads a project uses `versions[0]`, so the site works as before.
2. **Maintainer**: run the migration on the test database.
3. **Window (US1)**: the content without scrolling, window state, tabs with keyboard. First in one style.
4. **Styles and many names (US5, US6)**: the parts in all five styles, the style core, the row arrows.
5. **Admin (US2, US4)**: draft functions, list, fields, problems, questions, admin list.
6. **Old version of the site (US3)**: try `origin/master` on the changed test database.
7. **Finish**: end-to-end tests with sabotage, documentation, the manual scenarios and a look by the maintainer, then all
   checks once, one commit and one push.
8. **Release** by the maintainer, in the order of the spec.

Nothing is committed between these steps. The two commits with only the spec (dded5cf and 7d9ed61) were made before
this rule and were never pushed; they are folded into the one commit at the end.

## Needed from the maintainer

- **Before the end-to-end tests**: run `0003` on the test database, twice. The second time proves that a repeat is
  safe before the live database is touched; for `0002` that was never tried with the file itself. The seed needs the new columns, so without it every
  Cypress file fails at its start and leaves the test database empty.
- **Before the last checks and the push**: look at the tabs in each style on the local site. A wish after the push would
  cost a second commit.
- **Release**: sign-ups off in the live Supabase project, steps 3 to 7 of the [release order](./spec.md#release-order), and approval for issue #15.

## Risks

| Risk                                                                                                | Handling                                                                                                                |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The Mac OS X tabs could not be checked against a source                                             | Matched by eye and named in the reference sheet; the maintainer looks at them                                           |
| Projects with one version in the block layout look a little different                               | Wanted: the maintainer chose "never scroll". Content and picture sizes stay the same                                    |
| A tab row or page that is higher than measured leaves less room for the description                 | Maximums in the contract, and an end-to-end test for every style and layout                                             |
| Two more desktop icons in the seed end up below a window and break existing tests                   | Checked right after the seed changes (R9)                                                                               |
| More text on the first page lowers the Lighthouse performance score                                 | Only text, no pictures; compared with SC-008 before the release                                                         |
| The change of types touches most tests of projects                                                  | First step of the work, checked by the type checker, before anything new is built                                       |
| The pipeline of `master` uses the same test database                                                | The change only adds, and the old seed still fits on it                                                                 |
