# Research: Better Visibility in Search Engines

Tried on 2026-12-24 in temporary production builds against the test database, with the documentation of Next.js 16.5 that comes with
the package, and with the pages of Google and Vercel named below. All temporary code is removed.

## R1. How do search engines get the text of the projects?

- **Decision**: A component `ProjectIndex`, drawn by the server on the home page, in the part that is already there for screen readers.
  For each visible project a heading, the description and the list of techniques, all of the newest version. No links or buttons.
- **Rationale**: `app/page.tsx` already loads the visible projects for every request, so there is no extra call and a change in the
  admin panel is visible at once. Windows are drawn in the browser only and cannot give this text without scripts.
- **Is hidden text allowed?** Google calls text hidden "solely to manipulate search engines" spam, and lists "text that's only
  accessible to screen readers" as allowed. This text helps screen reader users: they can read all projects without opening windows. It is
  the same text as in the windows, so FR-002 is not only a wish but the reason why this is allowed. No extra search words may be added.
- **Alternatives**: Drawing the windows on the server: they need the size of the screen, so the first render would differ (constitution
  VI). A `noscript` part: not read by screen readers with scripts on, and search engines trust it less.

## R2. Where do the tags of each page come from?

- **Decision**: Closed by default. `app/layout.tsx` keeps only what every page shares (base address, title pattern, author; `keywords` goes, because Google ignores it) and says
  "do not list". `app/page.tsx` opens itself: description, own address, preview, and "list this". `app/login/layout.tsx` (new, because
  the page itself runs in the browser) and `app/not-found.tsx` only have a title; the admin panel gets a title too.
- **Rationale**: The faults on the live site come from the layout handing everything to every page. A page that is added later is now
  private until somebody opens it. Tried: login gives "Admin login | Guus van Meel" and `noindex`, without an own address or preview; an
  unknown address gives status 404, its own title and `noindex`.
- Login and admin also get a short description and their own address. Lighthouse takes both into account, also for pages that may not be
  listed. Calculated from the reports of 2026-12-24: without both, SEO goes from 66 to 54 (login) and from 69 to 58 (admin); with only a
  description to 63 and 66; with both it stays 66 and 69. An own address next to `noindex` is no contradiction, because it names the page
  itself.
- The title and description of the preview become the same as those of the page. Next.js fills them in by itself.

## R3. Rules for search engines (`robots.txt`)

- **Decision**: Allow everything and remove the lines that forbid `/admin` and `/login`.
- **Rationale**: Google: for `noindex` to work, the page "must not be blocked by a robots.txt file"; a blocked page can still appear in the
  results. The admin panel stays protected by signing in; `robots.txt` never protected anything. A signed-out visitor of `/admin` is sent
  to `/login`, which says `noindex`.
- **Test and preview versions**: Vercel sends `X-Robots-Tag: noindex` for previews and for the unique address of each release (Vercel,
  "Environments"). Nothing to build. A branch with its own domain would not get it; there is none.

## R4. The date in the list of pages

- **Decision**: `app/sitemap.ts` takes the latest `updatedAt` of the visible projects, through a pure function `lastChangeOf`. No
  projects or no valid date: no date. `changeFrequency` and `priority` go.
- **Rationale**: Tried: reading the projects makes the file dynamic by itself, so the date is always right. Now it is made once per build.
  Google uses the date only when it is "consistently and verifiably" right.
- **Found on the way**: `updateProjectVisibility` does not change `updated_at`. A project that becomes visible would not give a new date,
  against scenario 3 of user story 2. It sets `updated_at` from now on. The admin panel does not show this date, so nothing else changes.
- Hiding or deleting a project can move the date back to that of another project. That fits FR-009 and does no harm.

## R5. Information about the person

- **Decision**: One block of JSON-LD on the home page, made by a pure function: a `ProfilePage` about a `Person` (name, "Software
  Developer", address of the site, public profiles) and a `WebSite` with the name of the site. `<` is escaped, as Next.js advises.
- The profiles are a list `publicProfiles` in `config/site.ts`, now only GitHub. LinkedIn is one line once the address is known.
- **Alternatives**: `schema-dts` for types: a package for one small object (constitution XI).

## R6. The picture for shared links

- **Decision**: One picture file of 1200 × 630 px, at most 300 KB, in `features/search/linkPreview.jpg`, imported in `app/page.tsx`. The
  import gives the address, width and height.
- **Rationale**: Tried: the tags take the size of the real file, so the fault of the live site cannot come back. The address holds a code of
  the content, so LinkedIn and WhatsApp fetch a new picture when it changes.
- **JPEG**: the wallpaper of Windows XP is a photo. At this size it is 1,322 KB as PNG and 111 KB as JPEG with quality 85.
- **How it is made**: a temporary page draws the real `WindowFrame` in Windows XP on its wallpaper, enlarged, with the name at 80 px or
  more and "Software Developer" at 48 px or more. That is 20 and 12 px when shown 300 px wide. A screenshot of 1200 × 630 px is saved and the
  temporary page removed.
- **Alternatives**: Drawing it for each request with `next/og`: cannot use the styles of the site, for a picture that never changes.
  `app/opengraph-image.png`: also has the right size, but every page below it would get the preview.
- `public/profilepic.jpg` is then no longer used. It is a photo of the maintainer that may be useful for About Me (#16), so it is only
  removed after asking.

## R7. The "not found" page

- **Decision**: `app/not-found.tsx` draws a client component with the background of the style and one `WindowFrame`, with a heading, a
  sentence and the default button. It is loaded with `next/dynamic`.
- **Rationale**: Tried: the server reads the `theme` cookie here too, so the first render has the right style, with status 404. Every part
  exists in every style, so the style core does not change. No projects are read.
- **Why load it separately**: Next.js sends the root "not found" page along with every page. JavaScript per page, compressed:

  | Page            | Before | Normal import | With `next/dynamic` |
  | --------------- | -----: | ------------: | ------------------: |
  | `/`             |  224 K |         230 K |               227 K |
  | `/login`        |  238 K |         272 K |               241 K |
  | unknown address |  173 K |         207 K |               210 K |

- **A real button**: `<button>` in a small form that leads to `/`; the router takes over once the scripts are there. Without the form the
  first press was lost when it came before the scripts (found while testing). In many styles the looks for pointed at and pressed only work on real
  buttons (`enabled:hover`), and Space works as well as Enter.
- **Alternatives**: `global-not-found.tsx`: experimental, and has no layout, so no style.

- **Found on the way**: `/administrator` leads to the login page, because `lib/supabase/proxy.ts` protects every address that starts with
  `/admin`. It protects `/admin` and everything below `/admin/` from now on, and nothing else. Addresses below `/admin/` keep leading to login.

## R8. The visitor counter

- **Decision**: `<Analytics />` stays on the home page only. No code changes, but tests guard it.
- **Rationale**: Read in the package (2.0.1): it only reports the address where it is drawn, and following addresses by itself is off. So
  login, admin and "not found" are not counted, also not after a click in the start menu. Locally and in the pipeline the script does not
  exist, so tests are never counted. Vercel: no cookies, and a visitor cannot be recognised after 24 hours.
- **What tests can prove**: which addresses the page hands to the counter, and that a visit stores no cookie or other data. The script of
  Vercel itself only runs on the live site; there a manual check in the quickstart is needed.

## R9. Existing tests and scores

- Every search for a text in the present end-to-end tests is limited to a window, an icon or the admin panel. The new text on the home
  page is therefore not found by accident, and no present test has to change for it.
- Lighthouse before this spec (local and pipeline equal, 2026-12-24): `/` 98 / 100 / 96 / 100, `/login` 100 / 100 / 100 / 66, `/admin`
  100 / 96 / 100 / 69. The low SEO scores of login and admin are because they may not be listed, and that stays so on purpose. Compared as
  in spec 010: the median of three runs, local with local and pipeline with pipeline, with at most 2 points less for performance and nothing
  less for the other three.
