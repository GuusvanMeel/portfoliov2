# Quickstart: Validating Project Layouts and Pictures

## Prerequisites

- Test environment set up as in spec 002 (test database, `.env.test.local`)
- `npm ci`
- **By the maintainer**: the migration has been run on the **test** database
  ([steps](contracts/database-change.md)). Without it the reset of the test database fails, here and in the
  pipeline.

```powershell
npm run test:db:reset
```

Expected: `Seeded 5 projects, 2 test users`.

## Automated checks

```powershell
npm run test:components
```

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

Expected: `projectPictures.cy.ts` and `adminPictures.cy.ts` pass, and so do the changed `admin.cy.ts` and the
other existing tests.

## Manual scenarios

1. **Layouts**: open Seed Visible Project A, B and C. They open in landscape, block and mobile, without layout
   buttons.
2. **Carousel**: go through all pictures of project B in both directions. The controls, the text and the window do
   not move. The tall picture is complete; the small one is not enlarged.
3. **Keyboard**: Tab to next, press Enter, Space, Left and Right. The focus stays on the button.
4. **GIF**: go to the GIF. It plays; stop shows its first image; play starts at the beginning.
5. **Less motion**: Windows → Settings → Accessibility → Visual effects → Animation effects off, and reload. The GIF
   stands still until you choose play.
6. **Loading**: with the network tab open, load the desktop (no project pictures), open project B (two), choose
   next (one more).
7. **Two windows**: open project B twice and change the picture in one. Minimize and restore it: it keeps its
   picture.
8. **No pictures**: open Seed Without Pictures: only text, no frame.
9. **Themes**: the controls fit Win98, WinXP and classicMac. Drag the window by its title bar.
10. **Admin**: add three pictures to a project, one of them a GIF, move one up, remove one, choose mobile, save and
    reload. The form, the cover and the desktop agree.
11. **Refusal**: save with an empty address, `http://…` and an address of another site. Each picture has its own
    message, and all text is still there.
12. **Closing**: press Escape with and without changes.
13. **Safari engine**: repeat 2 and 4 in WebKit, because the pipeline only uses Chromium.

## The database change (before the live database)

On the test database, with the version that is live now (`origin/master` after a `git fetch`) running against it:
list, open, edit and create a project. Reorder the pictures of project B in the new version. Then run the migration a
second time and the check from the [contract](contracts/database-change.md) without its layout line. A project made
by the old version gets its picture in the list, project B keeps its new order, and the check returns no rows.

## Sabotage (constitution IX)

Break the behaviour behind each new or changed end-to-end test, check that it fails for that reason, restore
it and log it in `verification.md`. Examples: always use landscape, do not go from the last picture to the first,
keep the index in the component, use `cover`, load all pictures at once, ignore less motion, draw no message for a
failed picture, skip the address check, close without a question, do not save the order.

## Lighthouse

In the pipeline. Locally `npm run lighthouse:ci` builds with `.env.local`, which is the live database: use
`build:test` and `start:test` with `npx lhci collect --url=…` instead.

Expected: no category lower than the last result of spec 005 (performance / accessibility / best practices / SEO):
home 98 / 100 / 100 / 100, /login 100 / 100 / 100 / 66, /admin 100 / 96 / 100 / 69.
