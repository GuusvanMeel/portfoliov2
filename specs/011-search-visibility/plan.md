# Implementation Plan: Better Visibility in Search Engines

**Branch**: `Development` (no branch of its own) | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/011-search-visibility/spec.md`

## Summary

The server adds the text of every visible project to the part of the home page that is already there for screen readers. Pages are closed for
search engines unless they open themselves, and only the home page does. The list of pages gets the date of the last changed project. Shared
links get a real picture of 1200 × 630 px. An unknown address shows an error window in the visitor's style, made of parts that every style
already has. The visitor counter stays as it is, with tests around it, and a guide explains the steps in Google Search Console.

## Technical Context

- **Language and framework**: TypeScript 5 (strict), Next.js 16.5 (App Router), React 19, Tailwind CSS 4, CSS modules. No new package.
- **Storage**: Supabase, only read, with the call that exists. No database change. Changing the visibility of a project also sets the
  `updated_at` that is already there.
- **Testing**: Vitest in Chromium (`ProjectIndex`, `NotFoundWindow`) and Node (dates, person, `robots.txt`, visibility); Cypress
  (`search.cy.ts` and `notFound.cy.ts` new, `admin.cy.ts` extended); Lighthouse in the pipeline.
- **Platform**: desktop browsers, and readers without scripts such as search engines and link previews. Hosted on Vercel.
- **Performance**: no extra database call for the home page. At most 5 KB more compressed JavaScript on `/` and `/login`. Link picture at
  most 300 KB, never loaded by visitors of the desktop.
- **Constraints**: nothing on the desktop moves or looks different; no stops for the keyboard; no cookies for statistics.
- **Scale**: 1 public page, 3 kinds of private pages, 32 styles, a handful of projects.

Nothing is left to clarify; see [research.md](./research.md). The address of the LinkedIn profile is still to come from the maintainer. It is
one line in `config/site.ts` and holds up nothing but itself.

## Constitution Check

| Principle | Result                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| I         | The "not found" page is a window of the system. The readable text belongs to the page, as principle VIII asks                                     |
| II        | The error window uses `desktop`, `window` and `controls` of the style. No component asks for a name, and no style changes                         |
| III       | Looks are classes of the style; the place and size of the error window are in its own CSS module; only the sizes of the style are an inline style |
| IV        | The date and the information about the person are pure functions in `features/search/`; components only draw                                      |
| V         | Projects are read on the server through `features/projects/actions.ts`. Hidden projects are left out by the query, not by the page                |
| VI        | The text and the style of the "not found" page come from the server; the style from the cookie that exists                                        |
| VII       | All texts in `content/en.ts`; addresses in `config/site.ts`                                                                                       |
| VIII      | More content for screen readers and search engines; a real button; headings in order. No SEO score goes down (research R2)                        |
| IX        | Component and end-to-end tests are part of this spec; every new or changed end-to-end test is sabotaged                                           |
| X         | Names and imports follow the conventions                                                                                                          |
| XI        | No package. Tags that Google ignores (`keywords`, `priority`, `changeFrequency`) and the double preview texts go                                  |

No violations, before the research and after the design.

## Project Structure

### Documentation (this feature)

```text
specs/011-search-visibility/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/pages-for-search-engines.md
├── checklists/requirements.md
├── tasks.md                     # made by /speckit-tasks
└── verification.md              # made while building: sabotage and results
```

### Source code

```text
app/layout.tsx                                 only what all pages share; "do not list"
app/page.tsx                                   its own tags, ProjectIndex, information about the person
app/sitemap.ts, app/robots.ts                  real date; nothing forbidden
app/login/layout.tsx                           new: title
app/admin/page.tsx                             title
app/not-found.tsx                              new: title, loads the error window
components/ProjectIndex/ProjectIndex.tsx, .module.css, .test.tsx         new: the readable text
components/NotFoundWindow/NotFoundWindow.tsx, .module.css, .test.tsx     new: the error window
components/NotFoundWindow/NotFoundLoader.tsx   new: loads it only when needed
features/search/lastChange.ts, .server.test.ts new: date of the last change
features/search/aboutPerson.ts, .server.test.ts new: information about the person
features/search/linkPreview.jpg                new: the picture for shared links
features/projects/actions.ts, .server.test.ts  visibility also sets the date
config/site.ts                                 + publicProfiles
content/en.ts                                  texts of the "not found" page, profession; double preview texts go
cypress/e2e/search.cy.ts                       new: what search engines and link previews get, the counter
cypress/e2e/notFound.cy.ts                     new: the error window in every style
cypress/e2e/admin.cy.ts                        + changes reach the readable text and the date
lib/supabase/proxy.ts                          protects only /admin and what is below it
docs/search-engines.md                         new: the guide for the maintainer
docs/backlog.md, README.md                     updated
```

**Structure Decision**: the folders that exist, with one new feature folder `features/search/`.

## Order of Work

1. **Measure before**: Lighthouse on the present version, local, three runs.
2. **Tags**: layout closed for search engines, home page open.
3. **Readable text** (user story 1): `ProjectIndex`.
4. **Search engines** (user story 2): the date, the information about the person, the guide.
5. **Shared links** (user story 3): make the picture and look at it, also 300 px wide.
6. **Counter** (user story 4): only tests and a part of the guide.
7. **Private pages** (user story 5): login, admin, `robots.txt`, and the error window with a look at all 32 styles.
8. **Sabotage** of the end-to-end tests, which are written with each story.
9. **Finish**: documents, the whole suite once, and one commit.

Steps 3 to 7 do not depend on each other. Step 2 comes first, because it changes files that the others use.

## Risks

| Risk                                                                   | What is done about it                                                                                            |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Google sees the text for screen readers as hidden text                 | It is the same as in the windows and helps screen reader users (research R1). A test compares it with the window |
| Without the lines in `robots.txt`, search engines visit the login page | Needed for "do not list" to work. A test checks that every private page says it                                  |
| A page added later is not listed, because pages are closed by default  | On purpose; `docs/search-engines.md` says how to open one                                                        |
| The error window looks wrong in one of the 32 styles                   | Looked at in step 6; contrast and fit are tested in every style                                                  |
| LinkedIn or WhatsApp keep showing the old picture                      | The address changes with the picture; the guide has the link of LinkedIn's Post Inspector to refresh it          |
| Google does not list the site, or low                                  | Cannot be promised (SC-007 and SC-008 do not hold up the spec). The guide says what to look at after four weeks  |

## Complexity Tracking

No deviations.
