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

User stories 2, 5 and 6, the project window (2026-12-24, built together because they share the same components):

- Vitest: 344 tests pass. Types, lint and formatting pass.
- Cypress on port 3100: 78/78 pass, thirteen of them new.
- WebKit 26.5, Firefox 151 and Chromium, by a script with real pictures from Cloudinary: a GIF moves while playing
  (two screenshots differ), stands still when stopped (two screenshots are equal) and moves again after play. A
  tall and a small picture are complete and at most their real size (T043).

User story 3, the pictures in the admin panel (2026-12-24):

- Vitest: 384 tests pass, also with an empty Vite cache as in CI. Types, lint and formatting pass.
- Cypress on port 3100: 85/85 pass, seven of them new.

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

- With exactly two pictures the carousel forgot that the picture before was already loaded, so a GIF lost its
  button after going away and back. Fixed, with a component test.
- `next/image` loads a picture again whenever its `onError` function changes, which was at every redraw. The test
  that counts requests found it: four requests instead of two. Fixed, with a component test.
- The computer the tests run on can itself ask for less motion. The GIF tests therefore choose the setting.

- The first version of "adds, reorders and removes pictures" ended in the order in which the pictures were added,
  so saving the old order went unnoticed. The test now ends in another order.
- Supabase refuses sign-ins after about 30 in five minutes (measured: 32, then 429). Every reset of the test
  database signed in twice, and every admin test once more. A refusal looked like a wrong password to the reset,
  which then set the password again and signed everyone out. Now the users are checked once per run, a refusal
  is reported, and `logIn` signs in once per test file.
- The pipeline and a computer share the test database, but use different passwords for the test users. Whoever
  starts last sets its own, so a local run during a pipeline run makes sign-in tests fail in one of them. It
  happened on 2026-12-24 at 04:41. Never run the end-to-end tests locally while a pipeline is running.
- The project form is now longer than the screen. Cypress calls such a form not visible, so two checks look at its
  title field or save button instead (FR-032: the same step, another element).

## Sabotage log

| Test                                                                         | Sabotage                                         | Result                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| opens each project in its own layout                                         | the window always uses landscape                 | fails: `block` expected, `landscape` found                   |
| opens each project in its own layout                                         | a layout button is back in the window            | fails: button "Landscape" found                              |
| does not send the pictures of hidden projects with the desktop               | the desktop loads all projects                   | fails in the signed-in half: hidden description found        |
| goes through all pictures with the mouse                                     | next stops at the last picture                   | fails: position stays `4 / 4`                                |
| goes through all pictures with only the keyboard                             | the arrow keys do nothing                        | fails: position stays `1 / 4`                                |
| goes through all pictures with only the keyboard                             | a click takes the focus off the button           | fails: button not focused                                    |
| keeps everything in place for pictures of different shapes                   | the picture decides the height of the area       | fails: the places differ                                     |
| shows one picture without controls                                           | the bar is always there                          | fails: bar found                                             |
| keeps the picture of each of two windows                                     | the project content remembers the picture itself | fails: `2 / 4` expected, `1 / 4` found                       |
| loads pictures only when they are needed                                     | all pictures are loaded when a project opens     | fails: 4 requests instead of 2                               |
| loads pictures only when they are needed                                     | the desktop loads all project pictures           | fails: 4 requests instead of 0                               |
| drags a window by its title bar, and not by its picture or controls          | the bar counts as a title bar                    | fails: the window moved 80 px                                |
| has readable controls in every theme                                         | light grey position in WinXP                     | fails: contrast 1.82                                         |
| plays, stops and restarts a GIF                                              | the button does nothing                          | fails: still playing                                         |
| plays, stops and restarts a GIF                                              | the still is not drawn                           | fails: empty pixels instead of red                           |
| keeps a GIF still with less motion until play is chosen                      | the system setting is ignored                    | fails: plays at the start                                    |
| keeps a GIF still with less motion until play is chosen                      | going away and back does not reset it            | fails: still playing                                         |
| shows a message for a broken picture and keeps the others reachable          | no message                                       | fails: text not found                                        |
| shows a message for a broken picture and keeps the others reachable          | next is disabled at a failed picture             | fails: button disabled                                       |
| shows the message when the only picture is broken                            | no message                                       | fails: nothing visible                                       |
| shows a project without pictures as text only                                | the picture area is always there                 | fails: area found                                            |
| creates a project that is listed, kept after reload and shown on the desktop | "Add picture" does nothing for a new project     | fails: no picture field                                      |
| shows an error when saving fails and keeps the project unchanged             | the form is emptied after a failed save          | fails: the typed title is gone                               |
| adds, reorders and removes pictures and shows the result on the desktop      | the list is saved in the order of adding         | fails: wrong cover                                           |
| adds, reorders and removes pictures and shows the result on the desktop      | the last picture is used as the cover            | fails: wrong cover                                           |
| can remove the last picture                                                  | remove does nothing                              | fails: picture still there                                   |
| uses a description for screen readers                                        | the description is not saved                     | fails: title instead of the description                      |
| manages the list with only the keyboard                                      | the focus is not moved after moving a picture    | fails: button not focused                                    |
| refuses wrong addresses at the right picture and keeps everything typed      | the address check is skipped                     | fails: no message                                            |
| refuses wrong addresses at the right picture and keeps everything typed      | every message is at the first picture            | fails: no message at picture 2                               |
| asks before closing a changed form                                           | the form closes without a question               | fails: 0 questions instead of 1                              |
| saves an allowed picture that does not load, with a warning                  | the warning blocks saving                        | fails: the form stays open                                   |
| keeps a chosen layout after a reload and uses it on the desktop              | the form does not send the chosen layout         | fails after the reload: `mobile` expected, `landscape` found |

## Final checks

On 2026-12-24, for commit 4c415bd:

- Local: types, lint, formatting and build pass; Vitest 384/384.
- Pipeline on `Development` (run 51502373258): lint, types, Vitest and build, End-to-End 85/85 and Lighthouse pass.
  SonarQube fails with "Organization is not allowed to access data from non main branches"; it does not block.
- Local Cypress: 81/85 while that pipeline used the same test database. The 4 failures were all at signing in. After
  the pipeline the two files concerned passed, 20/20.

## Old version on the changed database

The old version is `origin/master` at 7645b89 (as last fetched on 2026-12-24 04:17), in a temporary worktree.

- **T034**: its own full Cypress suite passes on the changed test database: 62/62. It lists, creates, edits, hides
  and deletes projects there.
- **T035, partly**: with both versions running next to each other, the old version made a project with a picture and
  one without, and the new version reordered project B. After the fill step the first had its picture as the only
  one, the second an empty list, and every other list was unchanged, also the new order of project B. The fill step
  was done by a script with the same condition and values as the migration. **Still to do by the maintainer**: run
  the migration file itself a second time on the test project.
- **T036**: the new version shows both projects from the old version in landscape, with the picture they had. After
  a new cover in the new version, the old version shows that cover in its window and its form. After removing all
  pictures, the old version has no picture for that project.

## Lighthouse baseline vs result

Performance / accessibility / best practices / SEO. The baseline is the result of spec 005.

| Page     | Baseline             | Result               |
| -------- | -------------------- | -------------------- |
| `/`      | 98 / 100 / 100 / 100 | 97 / 100 / 100 / 100 |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/admin` | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69  |

Measured on 2026-12-24 on the maintainer's computer against the test database, median of three runs. The old version
measured there in the same way gives the same medians: 97 for `/` (97, 97, 98), so nothing is lower. The baseline of
98 comes from the pipeline, and there the new version scores exactly the baseline on all three pages (run
51502373258): 98 / 100 / 100 / 100, 100 / 100 / 100 / 66 and 100 / 96 / 100 / 69. `npm run lighthouse:ci` was not used, because locally it
builds with `.env.local`, the live database.

## Manual quickstart scenarios

Covered by the automated tests above or by a script in a real browser: 1 to 8 and 10 to 13. Screenshots of the
carousel in the three themes and of the project form were looked at.

Still for the maintainer: a judgement of the look of the controls in each theme (9), and the time of SC-005 (a layout
and three pictures within 2 minutes).

## Release

To do (T056). The text of the pull request is ready in [pull-request.md](./pull-request.md).
