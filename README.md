# GuusOS

The developer portfolio of Guus van Meel, built as a retro desktop operating system. Visitors switch
between 32 styles, each after a real operating system; projects appear as `.exe` icons on the desktop and open
in draggable windows. A protected admin area manages the projects.

- **Windows**: 1.0, 3.1, 95, 98, 2000, XP, Vista, 7, 8, 10 and 11
- **Macintosh**: System 1, Mac OS 8, Mac OS X, Mac OS X Leopard, OS X Yosemite and macOS Big Sur
- **Linux**: Ubuntu 8.04, Ubuntu 24.04, Fedora 40, Kubuntu 24.04 and Linux Mint 22
- **Other systems**: Amiga Workbench, Atari TOS, GEOS, RISC OS, IRIX, NeXTSTEP, OS/2 Warp, BeOS, Solaris with CDE
  and ChromeOS

Live: <https://portfoliov2-brown-theta.vercel.app>

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4 for theme appearance, CSS modules for layout
- [Supabase](https://supabase.com) for data and authentication (server-side only)
- `react-rnd` as the window container; dragging is in `features/windows/`
- Vitest (browser mode with Playwright), Cypress, Lighthouse CI
- Hosted on Vercel

## Folder structure

```text
app/                 routes: home page, login, admin (with route-private _components/)
components/          shared UI: Desktop, DesktopIcon, DraggableWindow, WindowFrame, Taskbar,
                     StartMenu, ThemeIcon, ThemeSwitcher, PictureCarousel, ProjectPicture,
                     ProjectVersion, VersionTabs, ProjectIndex (project text for search engines),
                     NotFoundWindow;
                     window content in components/apps/
features/            logic and data
  theme/             theme names, theme definitions (one file per theme), ThemeProvider
  windows/           window reducer, useWindowManager, app definitions
  desktop/           desktop icon selection, start menu
  errors/            the error windows of the DO NOT PRESS icon and their sounds
  notepad/           the text of Notepad, kept in the browser of the visitor
  games/             what all games share: rounds, pausing, reporting a result, best results
  pinball/, minesweeper/, snake/  the games themselves; their windows are in components/apps/
  projects/          server actions and their input check, types, database mappers, project form
                     and its draft, version names
  search/            what search engines and link previews get: the date of the last change, who the
                     site is about, the preview picture
  images/            image URL helpers (Cloudinary, Supabase storage), address check, stopping GIFs
hooks/               generic hooks (useEscapeKey, useClickOutside, useReducedMotion, useRowScroll,
                     useScrolls)
content/en.ts        all user-facing text
config/site.ts       site URL, contact form endpoint, public profiles
config/pictureHosts.ts  the only list of places project pictures may come from
config/games.ts      one switch that takes Pinball offline: no icon and no files
public/pinball/      the program and data of Pinball; tools/pinball/ is how they are made
lib/supabase/        Supabase clients for browser, server and proxy
cypress/             end-to-end tests
specs/               Spec Kit specifications
docs/backlog.md      backlog and planned specs
docs/search-engines.md  how to use Search Console, Bing and the visitor statistics
```

[docs/style-core.md](docs/style-core.md) describes everything a theme provides (every bar, button, field,
symbol, icon and size), the steps to add one, and a reference sheet of each original system. A test keeps
it equal to the theme definitions. Adding a theme needs a name in `features/theme/themeNames.ts`, a
definition in `features/theme/themes/` and its icons; no component changes. The rules behind this
structure are in `.specify/memory/constitution.md`.

## Getting started

Requirements: Node.js 22.

1. `npm ci`
2. Create `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ADMIN_EMAILS=you@example.com   # who may change projects in /admin
   ```

3. `npm run dev` and open <http://localhost:3000>

## Scripts

| Script                                       | What it does                                      |
| -------------------------------------------- | ------------------------------------------------- |
| `npm run dev`                                | development server                                |
| `npm run build` / `npm start`                | production build and server                       |
| `npm run lint` / `npm run typecheck`         | ESLint and TypeScript checks                      |
| `npm run format` / `npm run format:check`    | format with Prettier / check formatting           |
| `npm run test:components`                    | Vitest component tests in a headless browser      |
| `npm run test:components:coverage`           | the same with coverage (`coverage/vitest/`)       |
| `npm run dev:test`                           | development server against the test database      |
| `npm run test:db:reset`                      | reset the test database to the seed               |
| `npm run test:e2e`                           | Cypress end-to-end tests (needs a running app)    |
| `npm run cypress:open`                       | Cypress in interactive mode (needs a running app) |
| `npm run coverage:report`                    | coverage report from a Cypress run                |
| `npm run lighthouse:local` / `lighthouse:ci` | Lighthouse against the local app / Lighthouse CI  |

## Testing

Tests never touch the live database. Everything that reads or writes data uses a separate
Supabase **test project**, reset to the committed seed (`supabase/seed/projects.ts`) before every
end-to-end run. The schema lives in `supabase/migrations/`. A change of the live database is made by
hand, before the release that needs it; `supabase/README.md` has the steps. The newest one is
`0003_project_versions.sql`, for the versions of a project.

| Layer                 | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                                              | Where                                             |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Vitest, browser group | components, hooks, window manager, start menu, theme names, mappers, project pictures (with real pixels), project versions, project form, readable project text, "not found" window, Notepad, error windows and their sounds, the rules, rounds and results of the games, the real Pinball program                                                                                                                                                          | `*.test.ts(x)` next to the code                   |
| Vitest, node group    | server-only logic: admin check, project actions, test-environment guard, pipeline guard, theme icon files, the daily database call, the files for search engines                                                                                                                                                                                                                                                                                            | `*.server.test.ts`, `lib/testEnvironment.test.ts` |
| Cypress               | desktop (windows, dragging, taskbar, start menu with mouse and keyboard, startup windows, themes and their icons), project windows (layouts, versions, carousel, GIFs, missing pictures), contact form, admin flows with versions, the picture list and their error paths, sign-in and admin access, what search engines, link previews and the visitor counter get, "not found" window, Notepad, DO NOT PRESS with its windows and sounds, the three games | `cypress/e2e/`                                    |
| Lighthouse CI         | accessibility (hard gate), performance, best practices, SEO                                                                                                                                                                                                                                                                                                                                                                                                 | `lighthouserc.js`                                 |

### Run the tests locally

One-time setup: create the test project and `.env.test.local` as described in
`specs/002-reliable-e2e-test-db/quickstart.md`. Run `npx playwright install chromium` once for
Vitest.

```bash
npm run test:components     # Vitest (browser + node groups)
npm run test:db:reset       # optional: reset the test database by hand
npm run build:test          # production build against the test database, with coverage
npm run start:test          # terminal 1: serve that build
npm run test:e2e            # terminal 2: Cypress (resets the test database first)
npm run coverage:report     # Cypress coverage summary
```

Run Cypress against `build:test` + `start:test`, like CI does; the development server compiles
pages on first visit, which makes clicks land before the page is ready. The tests refuse to start
when `.env.test.local` is missing or points at the live database.
Cypress runs without retries, so a flaky test fails visibly. Supabase allows about 30 sign-ins in five
minutes: sign in through `logIn` of `cypress/support/admin.ts`, which does it once per file.
The pipeline uses the same test database with its own passwords. `npm run test:db:reset` and Cypress
therefore refuse to start while it is running, and a local run stops at its next test file when the
pipeline starts (`scripts/pipelineGuard.ts`). Do not push during a local run either.

## CI pipeline

`.github/workflows/main.yml` runs on pushes to `Development` and `master` and on pull requests into
`Development`. A pull request from `Development` into `master` starts no run of its own: it shows the
checks of the push, which tested the same commit. A newer push cancels a run that is still going for
the same pull request or branch.

1. **Lint, typecheck and build**: `npm audit` (production dependencies, high and critical), Prettier,
   ESLint, TypeScript, Vitest with coverage, `next build`
2. **End-to-End**: coverage build, the full Cypress suite, coverage report, videos and screenshots
3. **Lighthouse**: Lighthouse CI, at the same time as End-to-End; it only reads from the test
   database. Accessibility must be at least 0.90

Changes that only touch documentation (`docs/`, `specs/`, `.specify/`, `.claude/`, `*.md`) skip
everything except the change detection. A push is compared with the last commit that passed on its
branch, so documentation after a failed run does not hide the failure.

### Keeping the databases active

Supabase pauses a free database after about a week with little activity.
`.github/workflows/keep-databases-active.yml` therefore reads five times from the live and from the
test database every day. It uses the public keys, changes nothing, and fails visibly when one of the
two does not answer.

- **Start it by hand**: GitHub → Actions → Keep databases active → Run workflow.
- **After 60 days without repository activity** GitHub turns the schedule off. Open the same page and
  choose **Enable workflow**.

The schedule only runs from the `master` branch.

## Credits

The start logos of Windows 98, Windows XP and Mac OS 8 are the originals and belong to their owners. So is the flag on
the Windows button of the theme switcher: it is the logo of Windows XP with an outline. The apple, the penguin and the
picture of Various on the other three buttons were drawn for this project; that picture is made of the start marks of
ChromeOS, Amiga, NeXTSTEP and BeOS, which were drawn for this project too. All other icons, the scrollbar arrows and all
symbols on buttons were drawn for this project. So were the wallpapers, except that of Windows XP, which is also on the preview picture for shared links
(`features/search/linkPreview.jpg`). Start marks that look like the mark of a system were drawn again to recall it. The names and marks
of the systems are trademarks of their owners, who have nothing to do with this site.

- Windows 98 and Windows XP: © Microsoft, from <https://windowsicons.alexmeub.com>
- Classic Mac OS: © Apple, from
  [robbiebyrd/classicy](https://github.com/robbiebyrd/classicy/tree/a8d0744d3d070c8b4a89fa8c5f86c8542e593c0e)

Space Cadet is the original pinball game, and parts of it are **not covered by a licence** of this project or of their owners:

- **Table, pictures, sounds and icon** (`public/pinball/pinball.data`, `public/icons/games/pinball.png`): 3D Pinball for Windows - Space
  Cadet, © Microsoft, Maxis and Cinematronics. They have nothing to do with this site. On their request Pinball goes offline
  with `config/games.ts`.
- **Program** (`pinball.js`, `pinball.wasm`): [SpaceCadetPinball](https://github.com/k4zmu2a/SpaceCadetPinball) by Andrey
  Muzychenko, MIT licence (`public/pinball/LICENSE.txt`), changed as described in `tools/pinball/`.

Minesweeper and Snake, with their icons, were made for this project.

The error sounds in `public/sounds/` were made for this project and only recall the character of each system, except one:

- `ubuntu2404.mp3`: `dialog-error` of [Yaru](https://github.com/ubuntu/yaru) by Mads Rosendahl, © 2018,
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changed: one channel, other loudness, saved as MP3.

Fonts, with their licences next to the files in `public/fonts/`:

- MS Sans Serif and MS Sans Serif Bold by "lou", [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/),
  as converted by [98.css](https://github.com/jdan/98.css)
- ChicagoFLF by Robin Casady, public domain, as converted by
  [system.css](https://github.com/sakofchit/system.css)
