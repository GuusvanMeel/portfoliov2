# GuusOS backlog

## Summary

- Date: 2026-11-25 (after spec 001 PR 2, the foundation refactor)
- Source: [GitHub issues of GuusvanMeel/portfoliov2](https://github.com/GuusvanMeel/portfoliov2/issues),
  checked against the code on `Development`
- Open GitHub issues after the sync: 25 — high 5 · medium 10 · low 10 (12 existing issues plus
  13 new follow-up issues; #17 was closed as done in code)
- Follow-ups from spec 001: 15 (`F-1` … `F-15`); 13 are on GitHub as #41–#53, F-11 is
  informational and F-12 is covered by #16

Spec 002 (reliable end-to-end tests and a separate test database) resolves F-3 (#43), F-4 (#44),
F-6 (#46) and F-15 (#53); see `specs/002-reliable-e2e-test-db/`.

Spec 003 (theme and admin view preferences in cookies) resolves #20 and #22; see
`specs/003-preferences-in-cookies/`.

Spec 004 (window dragging) resolves #23 and F-7 (#47); see `specs/004-window-dragging/`.

Spec 005 (apps in the start menu) resolves F-1 (#41), F-9 (#49) and F-10 (#50); see
`specs/005-start-menu-apps/`.

Spec 006 (project layouts and pictures) resolves F-13 (#51); see `specs/006-project-pictures/`. It is
built on `Development`; the release needs a change of the live database first.

Spec 007 (style core) is built on the branch `007-style-core`: `docs/style-core.md` describes every part of a
theme, and the three themes follow their originals more closely. It does the active and inactive title bars
of #11; see `specs/007-style-core/`.

Spec 008 (project versions) is built on `Development`: a project can have several versions, chosen with tabs in its
window and managed in the admin panel; see `specs/008-project-versions/`. It does the last part of #15. The release
needs a change of the live database first.

The numbers in the list below were given before specs 007 to 013, so 007 to 013 are taken: open items get a new number
when their spec starts.

Spec 009 (more styles) is built on the branch `009-more-os-styles`: 27 more real systems, from Windows 1.0 to
ChromeOS, and a theme switcher with groups and years. It does the Windows versions of #11 and takes over item 10
below; Netscape was a browser and is left out. See `specs/009-more-os-styles/`.

Spec 010 (theme switcher with four buttons) is built on `Development`: buttons for Windows, Mac, Linux and Various, each
with a menu of its styles; see `specs/010-theme-switcher-families/`. It came from the maintainer and is not on GitHub.

Spec 011 (search visibility) is built on `Development`: search engines can read the text of every visible project, a shared
link has a real picture, private pages stay out of the results, and an unknown address shows an error window. The visitor
counter without cookies stays, and is guarded by tests. The maintainer's own steps are in `docs/search-engines.md`; see
`specs/011-search-visibility/`. `public/profilepic.jpg` is not used now and
stays, by decision of the maintainer: it can be used for About Me (#16).

Spec 012 (DO NOT PRESS and Notepad) is built on `Development`: an icon that opens ten error windows, each with an error sound
in the character of the style, and a notepad that keeps its text in the browser of the visitor; see
`specs/012-easter-egg-notepad/`. It came from the maintainer and is not on GitHub.

Spec 013 (games) is built on `Development`: Space Cadet (pinball), Minesweeper and Snake on the desktop, with the best results in the browser of
the visitor; see `specs/013-desktop-games/`. It does #12 except the global scoreboard, which is `R-5` now.

Six requests of the maintainer were added on 2026-12-24 and 2026-12-25: `R-1` … `R-6`, under "Requests of the maintainer". They
are not on GitHub yet and not in the counts above.

## Recommended spec order

1. ~~**003 Theme and preferences in cookies** — #20, #22.~~ Done in spec 003; later specs that add
   preferences reuse `lib/preferenceCookie.ts`.
2. **Admin security hardening (rest)** — F-5 (#45) server-side sign-in. F-4 and F-3 were done in spec 002.
3. ~~**004 Window dragging** — #23, F-7 (#47).~~ Done in spec 004: limits by visible area, a ghost per
   theme, and windows that keep their place when minimized.
4. ~~**005 Apps in the start menu** — F-9 (#49), F-10 (#50), F-1 (#41).~~ Done in spec 005: apps open from the
   menu, each has one window, and every theme has its own icons.
5. ~~**006 Project layouts and pictures** — F-13 (#51).~~ Built in spec 006: the layout is chosen per project in
   the admin panel, and a project can have several pictures, also GIFs, in a carousel.
6. **About Me and contact content** — #16, F-12. Replaces the visible placeholder.
7. **Mobile OS** — #30. Reuses the chrome-free apps from spec 001.
8. **Window chrome** — #11 (active/inactive title bars, maximize), #32. Depends on 002.
9. **Drag library experiment** — #21 (its own spec with a new number, constitution XI). Before or with item 8.
10. ~~**011 More themes** — #11 (Vista, 7, Netscape).~~ Built in spec 009, without Netscape.
11. **012 Boot screen** — #19.
12. ~~**013 Project versions** — #15 (v1/v2 windows).~~ Built in spec 008, as tabs in one window.
13. ~~**014 Space marine pinball** — #12.~~ Built in spec 013, with Minesweeper and Snake; the global scoreboard is R-5.
14. **Tech debt, any time** — F-2 (#42), F-8 (#48), F-11, F-14 (#52), F-16.
15. **Needs a decision first** — #24.
16. **Same size in every style** — R-1. Small, any time.
17. **Modular admin panel** — R-2. Before R-3 and R-4, so those are built as modules from the start.
18. **Picture upload and library** — R-3. After R-2.
19. **Visitor statistics** — R-4. After R-2; needs a decision about privacy first.
20. **Global leaderboards** — R-5. Any time; needs decisions about names, privacy and faked results first.
21. **Better Minesweeper and Snake** — R-6. The maintainer makes them again.

## Items

### #20 Move theme storage from localStorage to cookies

- Type: bug · Priority: high · Status: done in spec 003 (closes when the PR is merged)
- Done: the theme is stored in the `theme` cookie and rendered by the server on the first render;
  an existing localStorage theme is moved to the cookie once and then removed; invalid values fall
  back to WinXP. See `specs/003-preferences-in-cookies/`.
- Remaining: –
- Depends on: –
- Source: GitHub #20 · Spec: 003

### #16 Migrate About me and contact window

- Type: feature · Priority: high · Status: partly done
- Done: About window shown inside a window frame (placeholder text "About me content"); contact
  window with a working contact form; content styled through the theme
- Remaining: real About Me content, social links (in About and Contact)
- Depends on: –
- Source: GitHub #16 · Suggested spec: its own, with a new number

### #30 Mobile OS

- Type: feature · Priority: high · Status: not started
- Done: groundwork only — app content lives in chrome-free components under `components/apps/`
  and app definitions in `features/windows/appDefinitions.tsx` (spec 001)
- Remaining: mobile launcher, fullscreen/card panels with back/close, device detection that is
  hydration-safe
- Depends on: –
- Source: GitHub #30 · Suggested spec: its own, with a new number

### #11 Configurable theme system for Window frames

- Type: feature · Priority: medium · Status: partly done
- Done: Windows 98, Windows XP and Classic Mac themes (plus a debug theme); theme type and theme
  definitions per theme (spec 001 registry); theme switcher; theme saved in localStorage
- Remaining: Windows Vista, Windows 7 and Netscape-style themes; inactive title bar styling
  (`titleBarInactive` is defined in every theme but never used); maximize button
- Depends on: #20 (storage moves to cookies)
- Source: GitHub #11 · Suggested spec: window chrome; the new themes are done in 009

### #15 Show project data In windows on the front page

- Type: feature · Priority: medium · Status: built; stays open until the maintainer approves closing it
- Done: custom project window with a landscape, block or mobile layout, chosen per project in the admin
  panel (spec 006); visible projects on the desktop as `.exe` icons; project opens in a window with title, description, tags, image and
  GitHub link; hidden projects are filtered out
- Built in spec 008: versions of a project (v1/v2), as tabs in one window. Nothing is left after its release
- Depends on: –
- Source: GitHub #15 · Specs: 006, 008

### #19 Custom Boot screen

- Type: feature · Priority: medium · Status: not started
- Done: –
- Remaining: boot screen that also hides any loading time (issue text is in Dutch)
- Depends on: –
- Source: GitHub #19 · Suggested spec: 012

### #22 Persist admin project view preference using cookies

- Type: enhancement · Priority: medium · Status: done in spec 003 (closes when the PR is merged)
- Done: the list/grid choice is stored per browser in the `admin-view` cookie and rendered by the
  server; invalid values fall back to list. See `specs/003-preferences-in-cookies/`.
- Remaining: –
- Depends on: #20 (same cookie approach)
- Source: GitHub #22 · Spec: 003

### #23 Decent Ghosting effect for every style

- Type: enhancement · Priority: medium · Status: done in spec 004 (closes when the PR is merged)
- Done: every theme has its own `window.ghost`: an empty outline in Win98, classicMac and debug, a
  see-through window in WinXP, like the real systems
- Remaining: –
- Depends on: –
- Source: GitHub #23 · Spec: 004

### #32 Full resize implementation

- Type: enhancement · Priority: medium · Status: not started
- Done: –
- Remaining: resizing is currently turned off (`enableResizing={false}`); enable it and make the
  window content scale. `react-rnd` is kept as the window container for this; the limits in
  `features/windows/windowPlacement.ts` measure the drawn window, so they follow a new size
- Depends on: #21
- Source: GitHub #32 · Suggested spec: with the window chrome

### #17 Add Taskbar

- Type: feature · Priority: low · Status: done in code (closed 2026-11-25)
- Done: taskbar with start menu, open windows, active state, close buttons and tray; follows the
  theme; minimized windows stay in the taskbar
- Remaining: – (start menu items without actions are tracked as F-9 (#49))
- Depends on: –
- Source: GitHub #17 · Suggested spec: – (close)

### #21 Test multiple drag packages

- Type: enhancement · Priority: low · Status: not started
- Done: `react-rnd` is in use, since spec 004 only as the window container; dragging is our own code in
  `features/windows/useWindowDrag.ts`
- Remaining: compare react-rnd, react-moveable and react-draggable on speed and usability
- Depends on: –
- Source: GitHub #21 · Suggested spec: its own, with a new number

### #24 Styling mismatch between components

- Type: enhancement · Priority: low · Status: needs decision
- Done: –
- Remaining: decide whether per-component styling choices fit "themes are data"
  (constitution II); if yes, specify how a mixed theme is stored
- Depends on: #20
- Source: GitHub #24 · Suggested spec: – (decision first)

### #12 space marine pinball

- Type: feature · Priority: low · Status: built in spec 013, except the global scoreboard
- Done: playable in the browser, draggable window, keyboard and mouse controls, local scoreboard
- Remaining: the global scoreboard, which is R-5
- Depends on: –
- Source: GitHub #12 · Spec: 013

## Requests of the maintainer (2026-12-24)

The priorities are a proposal. None of these has a GitHub issue yet; see rows 30–33 below.

### R-1 Project `.exe` files have the same size in every style

- Type: bug · Priority: medium · Status: not started
- Done: –
- Remaining: the size of a project on the desktop changes a little with the style. `--desktop-icon-size` is 48 px in
  most styles, 52 px in ChromeOS and 56 px in Fedora, Mac OS X and Mac OS X Yosemite, and the styles that build on
  those. Use one size for all styles, and check that the name below the icon does not change the size either
- To decide: whether the opened project window is meant too. Its outside is 818 × 628 px in every style, but the title
  bar and borders differ, so the space for the project differs. Making that equal goes against rule 9 of
  `docs/style-core.md` (windows have the sizes of the original)
- Depends on: –
- Source: maintainer, 2026-12-24 · Suggested spec: –

### R-2 Modular admin panel that can be used in another portfolio

- Type: enhancement · Priority: high · Status: not started
- Done: groundwork only — the admin check, the project logic and the picture logic are in their own folders under
  `features/`, and the admin panel does not use the themes
- Remaining:
  - the whole admin panel can be taken to another portfolio without changing its code; what differs per site (name,
    links, texts, picture places, admin addresses, database) is configuration
  - every part (projects, pictures, statistics) is a module that can be left out without breaking the others
  - the admin panel does not depend on the desktop, and the desktop not on the admin panel; a check guards this
  - a short guide: what to copy, which settings and which database changes are needed
- To decide: how it is shared — a folder to copy, or a package with its own versions
- Depends on: –; R-3 and R-4 follow its structure
- Source: maintainer, 2026-12-24 · Suggested spec: –

### R-3 Upload pictures and GIFs in the admin panel, and choose from all stored pictures

- Type: feature · Priority: high · Status: not started
- Done: a project version can have several pictures and GIFs, but only by typing their address (spec 006, which left
  uploading out)
- Remaining:
  - upload pictures and GIFs from the project form to a Supabase storage bucket
  - an overview of all stored pictures, to choose from in the project form instead of typing an address
  - limits on file type and size, checked on the server; only admins can upload
- Note: the code only uses a bucket for desktop icons (`DesktopIcons`). The project pictures in the test seed are on
  Cloudinary, and only Cloudinary pictures are made smaller (`features/images/imageUrls.ts`). Check where the live
  pictures are, whether they have to move, and how large GIFs in the bucket stay fast
- To decide: whether pictures can also be deleted there, and what happens when a project still uses one
- Depends on: R-2
- Source: maintainer, 2026-12-24 · Suggested spec: –

### R-4 Visitor statistics in the admin panel

- Type: feature · Priority: medium · Status: not started
- Done: –
- Remaining:
  - the number of visitors per day, week and month
  - how long they stayed
  - possibly what they did, for example which projects, apps and styles they opened
  - visits of the admin and of the tests are not counted
- To decide: an own table in Supabase or an existing analytics service; what is stored about a visitor and for how
  long, and whether that needs consent (GDPR); whether "what they did" is part of the first version
- Depends on: R-2
- Source: maintainer, 2026-12-24 · Suggested spec: –

### R-5 Global leaderboards for the games

- Type: feature · Priority: low · Status: not started
- Done: groundwork only — every game reports a finished round in the same way to one place (`onRoundFinished` in
  `features/games/finishedRounds.ts`), with the game, level, result, time played, end and version of the rules. A leaderboard is one
  more receiver there; no game has to change
- Remaining: a table in the database with its access rules, sending a result, showing the best results of everyone
- To decide: what a visitor fills in as a name and how bad names are removed; whether visitors have to agree first (GDPR); how faked
  results are kept out, because every game runs in the browser of the visitor
- Depends on: –
- Source: maintainer, 2026-12-24, and GitHub #12 · Suggested spec: –

### R-6 Better Minesweeper and Snake

- Type: enhancement · Priority: medium · Status: not started
- Done: simple versions that work (spec 013), with rules, pause, high scores and tests
- Remaining: make both games again, with a look and buttons that are a lot more interesting. The maintainer does this personally
- Note: the rules are in `features/minesweeper/` and `features/snake/`, apart from the windows in `components/apps/`. The shared
  buttons are in `components/GameFrame/`; Space Cadet shows how a game can do without them
- Depends on: –
- Source: maintainer, 2026-12-25 · Suggested spec: –

## Follow-ups from spec 001

Left out of spec 001 because it allowed no visible, database, authentication or behaviour changes.

### F-1 (#41) Missing taskbar and login icons for classicMac and debug

- Type: bug · Priority: medium · Status: **done in spec 005** — every theme has its own five icons; debug is
  removed
- `/icons/classicMac/*` and `/icons/debug/*` do not exist, so those themes show broken images in
  the taskbar and start menu. There is also an empty, misspelled `public/icons/ClassisMac/` folder.
- Left out because: adding icons is a visible change.

### F-2 (#42) Rename database fields `imagesrc` and `Github_Link`

- Type: tech-debt · Priority: low
- Inconsistent column names; mapped in `features/projects/mappers.ts`.
- Since spec 006 `imagesrc` only follows the first picture of `pictures`, so the previous version of the site
  keeps working. It can be removed instead of renamed once going back is no longer needed.
- Since spec 008 these columns, and `description`, `tags`, `duration`, `layout` and `pictures`, only hold the
  **newest** version of a project; the others are in `older_versions`. A rename should make that clear.
- Left out because: no database changes in spec 001 (needs a migration).

### F-3 (#43) Separate test database for end-to-end tests

- Type: tech-debt · Priority: high · Status: **done in spec 002**
- Admin tests write `CYPRESS TEST` projects to the live database (cleaned up afterwards).
- Left out because: no database changes in spec 001.
- Done: separate Supabase test project, schema in `supabase/migrations/`, seed and reset script,
  guard that refuses the live database; Cypress and Lighthouse use it locally and in CI.

### F-4 (#44) Admin check in every data-changing server action

- Type: bug (security) · Priority: high
- `createProject`, `updateProject`, `updateProjectVisibility` and `deleteProject` in
  `features/projects/actions.ts` do not check the signed-in user; protection relies on the proxy
  and row-level security only (constitution V asks for a check in every mutation).
- Left out because: no authentication changes in spec 001.
- Status: **done in spec 002** — `requireAdmin()` with the `ADMIN_EMAILS` allowlist in all four
  actions; a signed-in non-admin on `/admin` is sent to `/`.

### F-5 (#45) Server-side sign-in

- Type: tech-debt (security) · Priority: medium
- `app/login/page.tsx` signs in with the browser Supabase client.
- Left out because: no authentication changes in spec 001.

### F-6 (#46) Typo `supebase_url` in `lib/supabase/server.ts`

- Type: tech-debt · Priority: low · Status: **done in spec 002**
- Left out because: `lib/supabase/*` was frozen in spec 001.

### F-7 (#47) Invalid debug theme class `outline-dotted-[#00ffff]`

- Type: bug · Priority: low · Status: **done in spec 004** (closes when the PR is merged)
- Not a valid Tailwind class, so the debug theme's dragging outline has no colour.
- Left out because: fixing it is a visible change.

### F-8 (#48) Tailwind class sorting

- Type: tech-debt · Priority: low
- Add `prettier-plugin-tailwindcss` and sort classes in one formatting commit.
- Left out because: reorders every class string, too noisy next to the refactor.

### F-9 (#49) Start menu items without actions

- Type: bug · Priority: medium · Status: **done in spec 005** — every item opens its app; "Projects" is removed
- "About me", "Projects" and "Theme switcher" in the start menu do nothing.
- Left out because: behaviour change.

### F-10 (#50) Always-visible theme switcher vs theme switcher window

- Type: enhancement · Priority: low · Status: **done in spec 005** — only the window remains, and it is open
  after loading
- The desktop always shows theme buttons at the top-left, and there is also a theme switcher window.
- Left out because: removing one is a visible change and needs a decision.

### F-11 Redundant focus on window click

- Type: tech-debt · Priority: low
- Removed during PR 2 for a SonarCloud finding: `WindowFrame` focused the window on click while
  `DraggableWindow` already does so on mousedown. Recorded so the change is traceable; no action
  needed unless a regression shows up.
- Left out because: – (already done; informational)

### F-12 "About me" placeholder text

- Type: feature · Priority: high
- The About window shows "About me content". Covered by #16.
- Left out because: content change.

### F-13 (#51) Project window layout buttons

- Type: enhancement · Priority: low · Status: **resolved by spec 006** (built; closes when the PR is
  merged) — the buttons are gone, and the admin chooses the layout per project
- Visitors see Landscape/Block/Mobile buttons that look like a development tool; decide whether the
  layout should follow the image instead.
- Left out because: visible change.

### F-14 (#52) Make the SonarQube quality gate blocking again

- The maintainer removed SonarQube from the pipeline after spec 007, so there is no gate at the moment.
- Type: tech-debt · Priority: medium
- Made non-blocking (`continue-on-error: true`) during PR 2 at the maintainer's request after the
  gate failed on moved code (new-code coverage 71% < 80%, reliability B). When picking this up,
  also check that the Vitest and Cypress coverage reports reach Sonar (PR #39 reported 0.0%).
- Left out because: maintainer decision.

### F-15 (#53) Desktop flows barely show up in Cypress coverage

- Type: tech-debt · Priority: low
- The Cypress coverage report covers few desktop lines although the desktop suite exercises them;
  check the instrumentation together with the SWC switch in spec 001 US4.
- Left out because: tooling is US4.
- Status: **done in spec 002** — desktop flows are in the report (numbers in
  `specs/002-reliable-e2e-test-db/verification.md`); `.nycrc.json` fixes the reported folders.
  Server-rendered code is still not counted: see F-16.

### F-17 Project id type is `number`, the database uses uuid

- Type: tech-debt · Priority: low
- `Project.id`, `ProjectRow.id` and the action parameters are typed `number`; the `projects.id`
  column is a uuid (string). It works because the id is passed through untouched.
- Left out because: type change across admin components; found at the end of spec 002.

### F-16 Server-side code in Cypress coverage

- Type: tech-debt · Priority: low
- Cypress coverage only collects browser-side counters; server components and server actions are
  never counted, and some client components map back to very few statements (e.g. `AboutApp`).
- Left out because: needs a server coverage endpoint; out of scope for spec 002.

## Proposed GitHub changes

Nothing is applied until each row is approved (FR-023b).

| #   | Issue      | Change                                                                                                                                                                                                                                                                                                       | Reason                                  | Approved                             |
| --- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------------------ |
| 1   | –          | Create labels `priority: high`, `priority: medium`, `priority: low`                                                                                                                                                                                                                                          | needed for rows below                   | ✅                                   |
| 2   | #20        | add `priority: high`                                                                                                                                                                                                                                                                                         | hydration bug                           | ✅                                   |
| 3   | #16        | tick "Create Contact window", "Style content inside WindowFrame"; add `priority: high`                                                                                                                                                                                                                       | done in code                            | ✅                                   |
| 4   | #30        | add `priority: high`                                                                                                                                                                                                                                                                                         | mobile visitors see the desktop         | ✅                                   |
| 5   | #11        | tick "Windows 98", "Windows XP", "Classic Mac", "Add a theme switcher", "Save selected theme in localStorage or database"; add `priority: medium`                                                                                                                                                            | done in code                            | ✅                                   |
| 6   | #15        | tick the first five checkboxes; add `priority: medium`                                                                                                                                                                                                                                                       | done in code; only v1/v2 windows remain | ✅                                   |
| 7   | #19        | translate body to English ("Also hide any loading times."), keep the original in `<details>`; add `priority: medium`                                                                                                                                                                                         | constitution VII                        | ✅                                   |
| 8   | #22        | add `priority: medium`; remove `wontfix` **or** close — maintainer chooses                                                                                                                                                                                                                                   | label contradicts open state            | ✅ priority added; `wontfix` removed |
| 9   | #23        | add `priority: medium`                                                                                                                                                                                                                                                                                       | –                                       | ✅                                   |
| 10  | #32        | add `priority: medium`                                                                                                                                                                                                                                                                                       | –                                       | ✅                                   |
| 11  | #17        | tick all three checkboxes and close with comment: "Done in code: the taskbar (`components/Taskbar/Taskbar.tsx`) has a start menu, open-window entries with active state and close buttons, follows the selected theme and keeps minimized windows. Start menu items without actions are tracked separately." | done in code                            | ✅                                   |
| 12  | #21        | add `priority: low`                                                                                                                                                                                                                                                                                          | –                                       | ✅                                   |
| 13  | #24        | add `priority: low`                                                                                                                                                                                                                                                                                          | needs decision                          | ✅                                   |
| 14  | #12        | add `priority: low`                                                                                                                                                                                                                                                                                          | –                                       | ✅                                   |
| 15  | F-1 → #41  | create issue (label `bug`, `priority: medium`)                                                                                                                                                                                                                                                               | follow-up                               | ✅                                   |
| 16  | F-2 → #42  | create issue (`enhancement`, `priority: low`)                                                                                                                                                                                                                                                                | follow-up                               | ✅                                   |
| 17  | F-3 → #43  | create issue (`enhancement`, `priority: high`)                                                                                                                                                                                                                                                               | follow-up                               | ✅                                   |
| 18  | F-4 → #44  | create issue (`bug`, `priority: high`)                                                                                                                                                                                                                                                                       | follow-up                               | ✅                                   |
| 19  | F-5 → #45  | create issue (`enhancement`, `priority: medium`)                                                                                                                                                                                                                                                             | follow-up                               | ✅                                   |
| 20  | F-6 → #46  | create issue (`enhancement`, `priority: low`)                                                                                                                                                                                                                                                                | follow-up                               | ✅                                   |
| 21  | F-7 → #47  | create issue (`bug`, `priority: low`)                                                                                                                                                                                                                                                                        | follow-up                               | ✅                                   |
| 22  | F-8 → #48  | create issue (`enhancement`, `priority: low`)                                                                                                                                                                                                                                                                | follow-up                               | ✅                                   |
| 23  | F-9 → #49  | create issue (`bug`, `priority: medium`)                                                                                                                                                                                                                                                                     | follow-up                               | ✅                                   |
| 24  | F-10 → #50 | create issue (`enhancement`, `question`, `priority: low`)                                                                                                                                                                                                                                                    | follow-up                               | ✅                                   |
| 25  | F-12       | no new issue: covered by #16                                                                                                                                                                                                                                                                                 | duplicate                               | –                                    |
| 26  | F-11       | no new issue: informational                                                                                                                                                                                                                                                                                  | –                                       | –                                    |
| 27  | F-13 → #51 | create issue (`enhancement`, `question`, `priority: low`)                                                                                                                                                                                                                                                    | follow-up                               | ✅                                   |
| 28  | F-14 → #52 | create issue (`enhancement`, `priority: medium`)                                                                                                                                                                                                                                                             | follow-up                               | ✅                                   |
| 29  | F-15 → #53 | create issue (`enhancement`, `priority: low`)                                                                                                                                                                                                                                                                | follow-up                               | ✅                                   |
| 30  | R-1        | create issue (`bug`, `priority: medium`)                                                                                                                                                                                                                                                                     | request of the maintainer               | ☐                                    |
| 31  | R-2        | create issue (`enhancement`, `priority: high`)                                                                                                                                                                                                                                                               | request of the maintainer               | ☐                                    |
| 32  | R-3        | create issue (`enhancement`, `priority: high`)                                                                                                                                                                                                                                                               | request of the maintainer               | ☐                                    |
| 33  | R-4        | create issue (`enhancement`, `question`, `priority: medium`)                                                                                                                                                                                                                                                 | request of the maintainer               | ☐                                    |

New issues get a link back to this file.

## Applied changes log

- 2026-11-25T21:08:26Z — row 1: created label `priority: high`
- 2026-11-25T21:08:27Z — row 1: created label `priority: medium`
- 2026-11-25T21:08:28Z — row 1: created label `priority: low`
- 2026-11-25T21:08:30Z — row 2: #20 added `priority: high`
- 2026-11-25T21:08:32Z — row 4: #30 added `priority: high`
- 2026-11-25T21:08:34Z — row 9: #23 added `priority: medium`
- 2026-11-25T21:08:37Z — row 10: #32 added `priority: medium`
- 2026-11-25T21:08:40Z — row 8: #22 added `priority: medium`
- 2026-11-25T21:08:41Z — row 12: #21 added `priority: low`
- 2026-11-25T21:08:44Z — row 13: #24 added `priority: low`
- 2026-11-25T21:08:47Z — row 14: #12 added `priority: low`
- 2026-11-25T21:09:02Z — row 3: #16 ticked "Create Contact window", "Style content inside WindowFrame"; added `priority: high`
- 2026-11-25T21:09:04Z — row 5: #11 ticked 5 checkboxes (Win98, XP, Classic Mac, theme switcher, saved theme); added `priority: medium`
- 2026-11-25T21:09:07Z — row 6: #15 ticked the first five checkboxes; added `priority: medium`
- 2026-11-25T21:09:17Z — row 7: #19 body translated to English (original kept in `<details>`); added `priority: medium`
- 2026-11-25T21:09:23Z — row 11: #17 ticked all three checkboxes, added `priority: low`, closed with comment
- 2026-11-25T21:10:17Z — row 15: created #41 for F-1
- 2026-11-25T21:10:17Z — row 16: created #42 for F-2
- 2026-11-25T21:10:17Z — row 17: created #43 for F-3
- 2026-11-25T21:10:17Z — row 18: created #44 for F-4
- 2026-11-25T21:10:17Z — row 19: created #45 for F-5
- 2026-11-25T21:10:17Z — row 20: created #46 for F-6
- 2026-11-25T21:10:17Z — row 21: created #47 for F-7
- 2026-11-25T21:10:17Z — row 22: created #48 for F-8
- 2026-11-25T21:10:17Z — row 23: created #49 for F-9
- 2026-11-25T21:10:17Z — row 24: created #50 for F-10
- 2026-11-25T21:10:17Z — row 27: created #51 for F-13
- 2026-11-25T21:10:17Z — row 28: created #52 for F-14
- 2026-11-25T21:10:17Z — row 29: created #53 for F-15
- 2026-11-25T21:13:12Z — row 8: #22 removed label `wontfix` (maintainer decision)
