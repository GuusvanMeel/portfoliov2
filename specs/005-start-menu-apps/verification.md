# Verification: Apps in the Start Menu

## Local results

Baseline before the first code change (2026-12-24, commit 24c0abc):

- Vitest: 21 files / 151 tests pass.
- Cypress against a fresh `build:test`: 47/47 pass (admin 9, authorization 5, contact 2, desktop 15,
  window dragging 16).

Result (2026-12-24):

- Vitest: 24 files / 197 tests pass. Types, lint and formatting pass.
- Cypress against `build:test` on port 3100: 62/62 pass (admin 9, authorization 5, contact 2, desktop 15,
  start menu 16, window dragging 15). Window dragging has one test less: the outline in the debug theme.
- GitHub, run 51484246869 on `Development` (a48e82c): lint, typecheck and build, End-to-End and Lighthouse
  succeed. SonarQube (non-blocking) fails: the SonarCloud plan gives no access to branches other than main.

Found while testing, different from the plan:

- A window that was opened right after another came to the front got the same stacking number. Opening
  and focusing now both use the next free number; `highestZIndex` starts at 1 instead of 2.
- The `▣` fallback of a desktop icon stays: a project made in the admin panel has no desktop icon.
- `cy.press` with Enter did not activate a button in Cypress, so the keyboard tests there use Space.
  `StartMenu.test.tsx` covers both Enter and Space with real key presses.

## Sabotage log

Each sabotage ran in a separate copy of the project, against the unchanged tests. Sabotages of
different behaviour shared a build; the message shows which one a test caught.

| Sabotage | Tests that failed, and why |
| --- | --- |
| Always open a new window | start menu: brings forward (2 windows found, 1 expected), restores (same), ten choices (10 found) |
| Restoring leaves the window minimized | start menu: restores a minimized app (window not found); desktop: minimizes and restores |
| Focus does not raise the window | start menu: brings an app forward (0 is not above 3) |
| About me without an action | start menu: opens each app, ten choices, keyboard; window dragging: buttons, front, see-through, restore (window not found) |
| No focus on the GuusOS button | start menu: keyboard, Escape (button not focused) |
| Escape is ignored | start menu: closes with Escape (menu still there) |
| An app icon back on the desktop | start menu: only project icons (`about` does not match `project-`) |
| Other order in the menu | desktop: opens and closes the start menu (order differs) |
| Contact in front at the start | start menu: startup, small browser, reopen after reload; desktop: startup |
| Only one startup window | desktop: startup and 6 tests that use Contact or count entries; start menu and window dragging: stop in the preparation |
| About me placed with its defined width | start menu: About me next to both (covers something) |
| About me at the place of the theme switcher | start menu: About me next to both (covers something) |
| Theme switcher at a quarter of the width | start menu: About me next to both (covers something) |
| Theme switcher window too low | start menu: three themes that fit (73 px in 49 px) |
| Chosen theme not saved | start menu: reopen after a reload, both debug tests (last step) |
| One icon file missing | start menu: loaded icon (Win98 contact has width 0) |
| Mac theme with the XP files | start menu: loaded icon (not 15 different icons) |
| Fixed icon in the taskbar | start menu: same icon in the taskbar (address differs) |
| `debug` still a theme | start menu: exactly three themes (4 found), both debug tests |
| Cookie value not checked | start menu: debug theme in the cookie (server error 500) |
| `localStorage` value not checked | start menu: debug theme in `localStorage` (page crashes) |
| Minimize closes the window | window dragging: buttons keep working (2 entries, 3 expected), both restore tests |
| Win98 moves windows to the corner | window dragging: windows keep their place when the theme changes (0 instead of 640) |
| No outline in Win98 and classicMac | window dragging: both outline tests (no outline found) |

## Lighthouse baseline vs result

Baseline: CI run 51472445019 (PR #65), the result of spec 004; same app code.

| URL    | Performance | Accessibility | Best practices | SEO |
| ------ | ----------: | ------------: | -------------: | --: |
| home   |          98 |           100 |            100 | 100 |
| /login |         100 |           100 |            100 |  66 |
| /admin |         100 |            96 |            100 |  69 |

Local result, normal build against the test database, three runs, median: home 98 / 100 / 100 / 100,
/login 100 / 100 / 100 / 66. No category is lower. /admin was not measured locally: the sign-in script
always uses port 3000.

Pipeline result (run 51484246869): home 98 / 100 / 100 / 100, /login 100 / 100 / 100 / 66,
/admin 100 / 96 / 100 / 69. Equal to the baseline.

## Manual quickstart scenarios

| # | Result |
| --- | --- |
| 1 Startup | Pass at 1280 × 720 (seen) |
| 2 One click | Pass for all three themes (seen) |
| 3 Menu | Pass (seen) |
| 4 About me | Pass at 1280 × 720 (seen) |
| 5 Open, hidden, minimized | Pass in Cypress; not repeated by hand |
| 6 Icons | Menu and taskbar match in every theme (seen). **Maintainer**: judge the look, and the sharpness at 200% zoom |
| 7 Keyboard | Pass in Vitest (Enter, Space) and Cypress (Space); not repeated by hand |
| 8 Focus after the mouse | Pass (menu closed, typed text in the name field) |
| 9 Old debug theme | Pass (cookie `debug` gives WinXP, no console errors) |
| 10 No projects | Pass with an empty test database: no icons, menu and windows work. Seed restored |

Noticed: `public/icons/WinXP/TaskbarLogo.png`, which was already there, has a white background. It
stands out more at 32 px on the green button.

## Daily call

`node --env-file=.env.test.local scripts/keepDatabasesActive.ts` on 2026-12-24, exit code 1 as intended,
because the live settings are missing locally:

```text
::error::live: failed (missing settings)
test: 5 reads succeeded
```

Still to do after the release to `master`: one run by hand on GitHub, and the check after 7 days (SC-009).
