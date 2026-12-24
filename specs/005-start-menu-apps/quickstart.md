# Quickstart: Validating Apps in the Start Menu

## Prerequisites

- Test environment set up as in spec 002 (test database, `.env.test.local`)
- `npm ci`

## Automated checks

```powershell
npm run test:components
```

Expected: the tests for the window rules, starting places, start menu, theme icons, theme names and the
daily call pass (rules: [start menu and windows](contracts/start-menu-and-windows.md),
[daily call](contracts/daily-call.md)).

```powershell
npm run build:test
```

```powershell
npm run start:test
```

In a second terminal:

```powershell
npm run test:e2e
```

Expected: `startMenu.cy.ts` passes, and so do the changed `desktop.cy.ts`, `windowDragging.cy.ts` and
the unchanged admin, authorization and contact tests.

## Manual scenarios

1. **Startup**: load the page in a 1280 × 720 browser window. The theme switcher is in front and active,
   Contact is at the right, and nothing overlaps. The project icons start at the top left.
2. **One click**: choose each theme in the theme switcher. The desktop changes at once.
3. **Menu**: the menu shows Theme switcher, About me, Contact and Admin login, each with a picture.
4. **About me**: open it at 1280 × 720. It appears just left of Contact and covers neither window.
5. **Open, hidden and minimized**: choose Contact while it is open, behind a project window, minimized
   and moved. The same window comes to the front in its own place each time.
6. **Icons**: open the menu in each theme. The pictures fit the style, are sharp at 100% and 200%
   browser zoom, and match the taskbar entries. Change the theme with the menu closed and again with
   windows open: the taskbar pictures change too.
7. **Keyboard**: Tab to the GuusOS button, Enter, Tab to About me, Enter. About me opens and the focus is
   on the GuusOS button. Open the menu again and press Escape: closed, focus on the button.
8. **Focus after the mouse**: open the menu and click in the name field of Contact. The menu closes and
   you can type at once.
9. **Old debug theme**: set the cookie `theme=debug` and reload. The desktop is WinXP and choosing another
   theme is remembered.
10. **No projects**: hide every project in the test database. The desktop is empty but works.

## Sabotage (constitution IX)

Break the behaviour behind each new or changed E2E test, check that the test fails for that reason,
restore it and log it in `verification.md`. Examples: always open a new window, swap the order of the
startup windows, give About me the place of the theme switcher, leave out the focus on the GuusOS button,
point one icon to a file that does not exist, keep `debug` as a valid name.

## Lighthouse

```powershell
npm run lighthouse:ci
```

Expected: no category lower than the last result of spec 004 (home 98 / 100 / 100 / 100).

## Daily call

Before the merge, with the test database only (the live settings are missing on purpose):

```powershell
node --env-file=.env.test.local scripts/keepDatabasesActive.ts
```

Expected: `test: 5 reads succeeded`, `live: failed (missing settings)` and exit code 1. This also shows
that one failing database does not stop the other.

After the merge into `master`:

1. GitHub → Actions → Keep databases active → Run workflow. Both databases succeed.
2. After 7 days, check in the list of runs that both succeeded at least once every 48 hours (SC-009).
