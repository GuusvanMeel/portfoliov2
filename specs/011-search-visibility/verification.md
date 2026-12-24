# Verification: Better Visibility in Search Engines

Date: 2026-12-24. Local, production build, test database.

## Checks

| Check                                      | Result                                                        |
| ------------------------------------------ | ------------------------------------------------------------- |
| Types, ESLint, Prettier                    | pass                                                          |
| Vitest, complete                           | 946 of 946 pass                                               |
| Production build                           | pass                                                          |
| Cypress, complete, on the production build | 145 of 145 pass                                               |
| Lighthouse                                 | no score lower (see below)                                    |
| CI pipeline | run 51659151765 (2d6eee3): all green, 946 and 145 tests pass, Lighthouse scores equal to before. The run before it failed in the typecheck: see "Found on the way" |

The files that only read ran side by side after one reset, with a temporary support file without the reset. With the normal
support file they may not: every run resets the database first, and two resets at the same moment give every project twice.

## Sabotage

Three builds with faults on purpose; all undone, and checked with a checksum per file.

| Test                                                    | Broken on purpose                                                                | Failure                                                    |
| ------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Search: text of every visible project                   | A: text of the oldest version. C: text of the hidden project on the page         | A: other texts. C: the text of the hidden project is found |
| Search: headings                                        | B: an `h3` per project                                                           | 13 headings instead of 7                                   |
| Search: same as the window                              | A: text of the oldest version                                                    | the window has other text                                  |
| Search: not on the screen                               | A: no `sr-only`                                                                  | size is not 1 by 1                                         |
| Search: every tag once                                  | A: no canonical. B: other preview description                                    | no canonical; "Something else"                             |
| Search: size of the picture                             | A: stated height 629. B: a file of 1000 × 525 with the stated size typed by hand | stated size; real size                                     |
| Search: who the site is about                           | A: other profession                                                              | "DesignerSoftware Developer"                               |
| Search: list of pages                                   | A: the date is always now                                                        | two different dates                                        |
| Search: robots.txt                                      | A: `/admin` forbidden. B: only `/public` allowed                                 | "Disallow" found; no `Allow: /`                            |
| Search: proof for Google                                | A: other text in the file                                                        | other text                                                 |
| Search: private pages                                   | A: login without canonical. C: pages open by default                             | no canonical; `index` without `noindex`                    |
| Search: signed out                                      | A: everything that starts with `/admin` protected                                | `/administrator` gives 200 instead of 404                  |
| Counter: one visit, and not on other pages (two tests)  | A: the counter in the layout                                                     | more addresses handed over                                 |
| Counter: stores nothing, nothing of Google              | A: a value in `localStorage`. C: a script named `gtag.js`                        | value found; script found                                  |
| Not found: error from the server in the style           | A: only drawn in the browser                                                     | no style in the answer                                     |
| Not found: every style                                  | A: a close button. B: no focus look. C: heading cut off                          | 6 parts instead of 5; same look with focus; heading named  |
| Not found: only the message                             | A: a close button                                                                | two buttons                                                |
| Not found: works without scripts                        | A: only drawn in the browser. B: no address in the form                          | no button; no address                                      |
| Not found: to the desktop                               | A: the button goes to login                                                      | `/login` instead of `/`                                    |
| Admin: create, edit, hide and show, delete (four tests) | A: the readable text is kept from the first request                              | old text, or the new project is missing                    |
| Admin: date for search engines                          | A: the date is always now. B: showing a project does not count as a change       | not the date of the seed; not later                        |

## Lighthouse before and after

Median of three runs: performance / accessibility / best practices / SEO.

| Page     | Before, local        | After, local         | Pipeline before (run 51643260753) |
| -------- | -------------------- | -------------------- | --------------------------------- |
| `/`      | 98 / 100 / 96 / 100  | 100 / 100 / 96 / 100 | 98 / 100 / 96 / 100               |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66              |
| `/admin` | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69               |

JavaScript, compressed: `/` from 225 to 227 KB, `/login` from 239 to 241 KB, unknown address from 173 to 207 KB. Measured on
builds without coverage code: `build:test` adds about 30 KB of it.

## Styles looked at

The error window at 1280 × 720, with the focus on the button. In all 32 styles the window is complete, the texts are
readable and the focus is visible: `Win1`, `Win31`, `Win95`, `Win98`, `Win2000`, `WinXP`, `WinVista`, `Win7`, `Win8`, `Win10`, `Win11`,
`macSystem1`, `classicMac`, `macOSX`, `macLeopard`, `macYosemite`, `macBigSur`, `ubuntu804`, `ubuntu2404`, `fedora`, `kubuntu`, `linuxMint`,
`amiga`, `atariTos`, `geos`, `riscOs`, `irix`, `nextStep`, `os2Warp`, `beOs`, `solarisCde`, `chromeOs`.

In some styles (such as Ubuntu 24.04, Fedora, Mint and Mac OS X) the title is not exactly in the middle: the style keeps room for
window buttons, and this window has none. Left as it is, because the styles do not change for this page.

## Found on the way

- The button in the error window did nothing when it was pressed before the scripts had loaded. It is in a small form now, so the browser
  itself can go to the desktop.
- `next/navigation` was found by Vitest in the middle of a run, which made other tests fail with an empty cache, as in the pipeline.
  It is named in `vitest.config.ts` now; tried with an empty and with a filled cache.
- Hiding a project gives the list of pages the date of the projects that are still visible, so it can go back. That is what FR-009 asks,
  and it tells nothing about hidden projects.
- The first pipeline run failed: TypeScript did not know the imported picture. The types for that are made by Next.js in
  `next-env.d.ts`, which is not in git, and the pipeline checks the types before it builds. `npm run typecheck` makes them first now.
  Reproduced and solved locally without that file and without `.next`.

## Quickstart

| Step                            | Result                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------- |
| 1, 2: home page without scripts | the text of the six visible projects, nothing of the hidden one                   |
| 3: `/sitemap.xml`               | one address with the date of the last change; later after showing a project       |
| 4, 5: error window              | seen in all 32 styles; click, Enter and Space go to the desktop in the same style |
| 6: link picture                 | name and profession readable at 300 px wide; 1200 × 630 px, 108 KB                |

Read from the answers of the server and in a real browser, by scripts and with screenshots.

## Still open

- Answered by the maintainer: the LinkedIn address is in `config/site.ts`, and `public/profilepic.jpg` stays (T013, T027).
- After the release: the last part of `quickstart.md`, by the maintainer.
