# Verification: Project Layouts and Pictures

## Local results

Baseline before the first code change (2026-12-24, commit 95d548b plus the documents of this spec):

- Vitest: 24 files / 197 tests pass.
- Cypress against a fresh `build:test` on port 3100: 62/62 pass (admin 9, authorization 5, contact 2, desktop 15,
  start menu 16, window dragging 15).

After the foundation, before the change of the test database (T005):

- Vitest: 26 files / 273 tests pass. Types, lint and formatting pass, and `build:test` succeeds with the new
  `config/pictureHosts.ts`.
- Cypress with the **old** seed on the unchanged database: 53/53 pass (authorization, contact, desktop, start menu,
  window dragging). The admin tests wait for T005, because saving needs the new columns.
- The helpers in `cypress/support/pictures.ts` were tried with a temporary test, which was removed again.

After the change of the test database (T005, run by the maintainer on 2026-12-24):

- The three projects of the old seed kept their picture as the only one in their list, equal to `imagesrc`, in
  landscape. The database itself refuses an unknown layout and a picture list that is not a list.
- `npm run test:db:reset`: `Seeded 5 projects, 2 test users`.
- Cypress with the new seed: 62/62 pass, the same tests as in the baseline.

User story 1, layout per project (2026-12-24):

- Vitest: 27 files / 283 tests pass. Types, lint and formatting pass.
- Cypress on port 3100: 65/65 pass, three of them new.

Found while testing:

- Every Cypress file resets the database, not only the admin tests. On a database without the new columns that
  reset deletes the projects and then fails, which leaves it empty. This happened once to the test database; the
  old seed was put back, so T005 changes a database with projects in it.
- On a database without the new columns, the new version shows projects without a picture and cannot save them. The
  live database must therefore be changed before the release, as the release order says.

- After a failed save, React resets a form that uses `action`: the layout choice showed the old layout while the new
  one was still selected behind it. The form now uses `onSubmit`, which the plan already had for US3 (research R8).
  The other fields keep their text too.
- For anonymous visitors the database itself hides hidden projects, so a missing filter in the app went unnoticed.
  The test for hidden projects therefore also asks for the desktop as a signed-in user.

## Sabotage log

| Test                                                            | Sabotage                                 | Result                                                       |
| --------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| opens each project in its own layout                            | the window always uses landscape         | fails: `block` expected, `landscape` found                   |
| opens each project in its own layout                            | a layout button is back in the window    | fails: button "Landscape" found                              |
| does not send the pictures of hidden projects with the desktop  | the desktop loads all projects           | fails in the signed-in half: hidden description found        |
| keeps a chosen layout after a reload and uses it on the desktop | the form does not send the chosen layout | fails after the reload: `mobile` expected, `landscape` found |

## Old version on the changed database

To do (T034 to T036).

## Lighthouse baseline vs result

Performance / accessibility / best practices / SEO. The baseline is the result of spec 005.

| Page     | Baseline             | Result |
| -------- | -------------------- | ------ |
| `/`      | 98 / 100 / 100 / 100 |        |
| `/login` | 100 / 100 / 100 / 66 |        |
| `/admin` | 100 / 96 / 100 / 69  |        |

## Manual quickstart scenarios

To do (T053).

## Release

To do (T056).
