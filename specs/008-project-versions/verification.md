# Verification: Project Versions

## Local results

**Baseline.** Pipeline run 51591018255 of commit 5d365db was green, so the full suite was not run again before the
work started.

**Before the change of the test database** (2026-12-24). Everything here ran without the new columns:

- Vitest, types, lint, formatting and the production build: see the table.
- Room in the project window, measured in the browser at 1280 × 720 with the seed: 5 styles × 11 versions. The content
  never sticks out, the window stays 818 × 628 at the same place, and the row of tabs does not move. Long
  descriptions keep 180 to 356 px.
- `projectVersions.cy.ts` was tried on a production build with a temporary page that showed the seed without the
  database. All 12 tests pass. `projectPictures.cy.ts` and `desktop.cy.ts` pass on that page too, except for the
  request to the database itself, which that page does not have. The page is removed again. These runs do
  **not** replace the runs against the changed test database.

| Check                          | Result                               |
| ------------------------------ | ------------------------------------ |
| Vitest                         | 39 files / 584 tests pass            |
| `npm run typecheck`            | no errors                            |
| `npm run lint`                 | no errors                            |
| `npm run format:check`         | all files formatted                  |
| `npm run build:test`           | builds                               |

**After the change of the test database** (T004, run by the maintainer on 2026-12-24):

- The five projects of the old seed kept their content and have one version without a name.
- `npm run test:db:reset`: `Seeded 7 projects, 2 test users`. No icon is below a window that opens at the start, in all
  five styles.
- Cypress on a production build, all files once: **114/114 pass**, 21 of them new (12 visitor, 9 admin).

Found while testing:

- The arrows of the row in Windows XP had a contrast of 4.18 on the lightest part of the button. They are darker now.
- The first tab has a margin of 2 px. After going back to it, the back arrow stayed enabled with nothing left to show.
  Going to the first or the last tab now scrolls to the very end.
- `cy.press` sends Enter without pressing the button, as the start menu tests found before. The end-to-end tests
  use the space bar; `VersionTabs.test.tsx` covers Enter with real keys.
- Cypress does not give elements their look under the pointer. `cypress/support/hover.ts` moves the real pointer.
- "starts a version at its first picture and at the top of its text" went through a version with a short text, which
  goes to the top without any help. The sabotage showed it. The test now also goes from one long text to another.

## Sabotage log

Done on 2026-12-24, each on a production build against the test database, and restored. Afterwards all tests pass again.

| Test | Sabotage | Result |
| ---- | -------- | ------ |
| shows the content of each version, chosen with the mouse | the window always shows the newest version | fails: text of `2024 redesign` expected |
| chooses versions with only the keyboard | the arrow keys do nothing | fails: tab not focused |
| keeps the window and the tabs in place in every layout | the row is 20 px lower in one layout | fails: the places differ |
| keeps the window and the tabs in place in every layout | the chosen tab has bold letters | fails: the places differ |
| starts a version at its first picture and at the top of its text | choosing a version keeps the number of the picture | fails: the content breaks on a picture that is not there |
| starts a version at its first picture and at the top of its text | the content is not made new for another version | **passed at first**, see above; now fails: 754 px instead of 0 |
| keeps the version of each window until it is closed | the project content remembers the version itself | fails: `v3` instead of `2024 redesign` |
| loads no pictures of a version before it is chosen | the pictures of every version are drawn | fails: 3 requests instead of 2 |
| loads no pictures of a version before it is chosen | the arrow keys choose right away | fails: 3 requests instead of 2 |
| shows no tabs for one version | the row is always drawn | fails: row found |
| drags the window by its title bar, not by the tabs | the row is a drag handle | fails: the window moved 80 px |
| never scrolls as a whole, in every layout and style | the description has a fixed least height | fails in Win98: 725 px in a room of 603 |
| looks chosen, pointed at and focused in every style, and stays readable | the chosen tab looks like the others (Win98) | fails: the same shape |
| looks chosen, pointed at and focused in every style, and stays readable | the chosen tab only has another colour (Win98) | fails: the same shape |
| looks chosen, pointed at and focused in every style, and stays readable | nothing changes under the mouse (Win98) | fails: the same look |
| looks chosen, pointed at and focused in every style, and stays readable | no line around the focus (WinXP) | fails: no line |
| looks chosen, pointed at and focused in every style, and stays readable | light grey names (WinXP) | fails: contrast 2.04 |
| reaches every one of ten long names in every style | the row arrows never appear | fails: arrow not found |
| reaches every one of ten long names in every style | the names wrap | fails: 3 lines instead of 1 |
| reaches every one of ten long names in every style | the focused tab is not brought into view | fails: 856 px outside the row |
| reaches every one of ten long names in every style | light grey row arrows (WinXP) | fails: contrast 1.51 |
| brings the chosen version into view after another style | the row does not follow a change of size | fails: 708 px outside the row |
| does not send the pictures of hidden projects with the desktop | the desktop loads all projects | fails in the signed-in half: hidden description found |
| does not send the pictures of hidden projects with the desktop | the hidden project is visible in the database | fails: the hidden project is in the answer of the database |
| adds an empty version and a copy, and shows them on the desktop | only the newest version is saved | fails: no "3 versions" after the reload |
| adds an empty version and a copy, and shows them on the desktop | a copy shares its pictures with the original | fails: the original has the picture of the copy |
| renames, moves and removes versions | removes without waiting for a yes | fails: `v1` is gone |
| cannot remove the only version | remove is never disabled | fails: button enabled |
| keeps what is typed when another version is opened | opening a version puts the first draft back | fails: the typed text is gone |
| shows the number of versions and the cover of the newest | the list shows the oldest version | fails: tag of the newest not found |
| shows the number of versions and the cover of the newest | the number is also shown for one version | fails: number found |
| opens the version with a mistake | the version is not opened | fails: version 1 open instead of 2 |
| opens the version with a mistake | the form does not check names | fails: version 3 open instead of 2 |
| asks before saving an empty version | never asks | fails: 0 questions instead of 1 |
| asks before saving an empty version | the answer no is ignored | fails: the form is closed |
| keeps every version after a failed save | a failed save puts the first draft back | fails: the copy is gone |
| asks before closing when only versions were changed | versions do not count as a change | fails: 0 questions instead of 1 |

Checks of the style contract (T049): without `versions.arrow` in Windows 7, `npm run typecheck` names the missing part and
the file. Without the row `versions.page` in `docs/style-core.md`, its test fails for all five styles and names the part.

## Old version on the changed database

On 2026-12-24, with a separate copy of `origin/master` (5f1bab9, the version that is live now) and the test settings:

- Its own complete Cypress suite passes on the changed database: 93/93.
- With the new seed it shows every visible project with its newest version, and no tabs.
- Editing "Seed Versions Project" there changes only `description` and `updated_at`. The older versions and the names
  are unchanged, so nothing needs repair after going back (FR-029).
- The projects it left behind open in the new version as projects with one version, with the same text, tags, time,
  layout, link and pictures as in the database. The hidden one is not there (FR-027).
- The copy, with its settings file, is removed, and the test database has the new seed again.

## Lighthouse baseline vs result

Performance / accessibility / best practices / SEO. The baseline is pipeline run 51591018255. Measured on 2026-12-24 on
the maintainer's computer against the test database, median of three runs, for the live and the new version.

| Page     | Baseline (pipeline)  | Live version, here   | New version, here    | New version, pipeline |
| -------- | -------------------- | -------------------- | -------------------- | --------------------- |
| `/`      | 98 / 100 / 100 / 100 | 98 / 100 / 100 / 100 | 98 / 100 / 100 / 100 | 98 / 100 / 100 / 100  |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66  |
| `/admin` | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69   |

The pipeline of the push to `Development` (run 51614092841, commit 1903336) is green: 584 component and server tests,
114/114 Cypress tests, and exactly the baseline on all three pages (SC-008).

## Manual quickstart scenarios

- The scenarios for the visitor and the admin are all part of the end-to-end tests above.
- Touch, simulated in Chromium: tapping chooses a version in all five styles. Swiping the row of "Seed Many Versions"
  moves it 285 px, and swiping the description scrolls that box.
- The maintainer looked at the local site on 2026-12-24 and approved it (T059). The time for a copy with one changed
  picture (SC-005) was not reported.
- Not tried on a real touch screen or with a real screen reader.

## Release

Pushed to `Development` as one commit (1903336) on 2026-12-24, with a green pipeline. The live database has not been
touched, and nothing is merged into `master` yet.

## Chosen version out of view after another style (2026-12-25)

Run 51693778010 on `master` failed on "brings the chosen version into view after another style": the chosen tab stuck out
378 px. When the font of a style arrived just before the browser reported an earlier scroll of the row, `useRowScroll`
took the wider tabs for a visitor who scrolled away. It now ignores a scroll that comes together with other widths.

| Check                                                                 | Before       | After      |
| --------------------------------------------------------------------- | ------------ | ---------- |
| Production build, `Win98` to `classicMac` with the font 0–90 ms later | 9 of 176 bad | 0 of 243   |
| New test in `hooks/useRowScroll.test.tsx`, which fires that order     | fails        | passes     |
