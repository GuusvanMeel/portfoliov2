# Verification: Window Dragging

## Local results

Baseline before the first code change (2026-12-24, branch point a07c9c1):

- Vitest: 19 files / 110 tests pass.
- Cypress against `build:test` + `start:test`: 31/31 pass (admin 9, authorization 5, contact 2,
  desktop 15).
- Typecheck and lint: pass.

Result after the last code change (2026-12-24):

- Vitest: 21 files / 151 tests pass.
- Cypress against `build:test` + `start:test`: 47/47 pass (admin 9, authorization 5,
  contact 2, desktop 15, window dragging 16).
- Typecheck, lint, format check and build: pass.

## Sabotage log

Each sabotage was a temporary code change in a fresh build with the test environment; the code was
restored afterwards. Sabotages were combined in five builds (A–E). Where several sabotages in one build
could reach the same test, the failure message shows which one it caught.

| Build | Sabotage | Test that failed | Failure |
| ----- | -------- | ---------------- | ------- |
| A | Rule 4 of the limits replaced by half per direction | keeps at least half … in a lower corner | visible share 0.25 instead of 0.5 |
| B | The old rectangular limit | keeps at least half … at every edge, and in a corner | visible share 1 instead of 0.5 |
| C | `overflow-clip` removed | keeps at least half … at every edge, and in a corner | page 1605 px wide instead of 1425 |
| A | `overflow-hidden` instead of `overflow-clip` | does not scroll the desktop to a field that is off screen | desktop scrolled 24 px |
| A | Browser `resize` ignored | moves windows back when the browser gets smaller | visible share 0 |
| D | Only the title text starts a drag | drags from the title, the empty title bar and the gap … | the drag from the empty bar did nothing (920 instead of 800) |
| A | Drags allowed from the buttons | does not drag from the buttons or the content … | `[data-dragging]` exists |
| B | Drags allowed from the content | does not drag from the buttons or the content … | `[data-dragging]` exists |
| A | No focus on press | brings a dragged window to the front | taskbar entry not active |
| B | The window moves together with the outline | drags an outline … (Win98, classicMac, debug) | window at 360 instead of 1040 during the drag |
| C | The ghost stays after release | drags an outline … (3×); drags a see-through window in WinXP | outline still exists; opacity 0.75 |
| A | Outline z-index below the windows | drags an outline … (3×) | z-index check failed |
| A | Empty WinXP ghost classes | drags a see-through window in WinXP | opacity 1 during the drag |
| A | Ghost shown on press | shows no ghost for a click on the title bar | outline exists |
| A | Position reset on a theme change | keeps windows in place when the theme changes | window at 1040 instead of 640 |
| E | `position` not passed to the window | restores a minimized window where it was | window at 1040 instead of 540 |
| A | No limit on mount | restores a minimized window within a smaller browser | visible share 0 |
| A | A closed window's position reused | opens a closed window at its starting position | window at 540 instead of 1040 |

After the sabotage, "keeps windows in place when the theme changes" got one extra check (the drag itself
worked); the check that the sabotage broke is unchanged.

## Also on this branch: sign-in fix (not part of spec 004)

A signed-in user without admin rights was sent from `/admin` to the desktop and could never reach the
login page. They now go to `/login` with an explanation. Changed test: "lets a signed-in user who is not
an admin switch to an admin account". Sabotage: the old redirect to `/`; only this test failed, because
the explanation never appeared. Afterwards 47/47 Cypress tests pass.

## Lighthouse baseline vs result

Baseline: CI run 45737336312 (PR #64, commit 12e9e47; same app code as this branch started from).

| URL    | Performance | Accessibility | Best practices | SEO |
| ------ | ----------: | ------------: | -------------: | --: |
| home   |          98 |           100 |            100 | 100 |
| /login |         100 |           100 |            100 |  66 |
| /admin |         100 |            96 |            100 |  69 |

Result: CI run 51472445019 (PR #65), Lighthouse job. No category is lower.

| URL    | Performance | Accessibility | Best practices | SEO |
| ------ | ----------: | ------------: | -------------: | --: |
| home   |          98 |           100 |            100 | 100 |
| /login |         100 |           100 |            100 |  66 |
| /admin |         100 |            96 |            100 |  69 |

## Manual quickstart scenarios

Checked on 2026-12-24 against the final `build:test`. "Automated" means a test covers it; "browser" means it
was also looked at in a real browser at 1200 × 800 or 375 × 667.

| # | Scenario | Result | Checked by |
| - | -------- | ------ | ---------- |
| 1 | Edges | pass | automated |
| 2 | Corner | pass; glides without jumps in the limit test | automated |
| 3 | Taskbar | pass | automated |
| 4 | Overshoot | pass | automated |
| 5 | Grab points | pass, buttons also with real Enter and Space | automated; drag with the mouse in the browser |
| 6 | Ghosts | pass, all four themes | automated and browser |
| 7 | Interruption | pass with `blur`, `pointercancel` and a move without a button; not tried with a real Alt+Tab | automated |
| 8 | Minimize | pass | automated |
| 9 | Smaller browser | pass | automated |
| 10 | Small browser window | pass; project window (818 × 628) stays reachable at 375 × 667 | automated and browser |

For the maintainer: how smooth dragging feels, whether each outline is clear enough, and scenario 7
with a real Alt+Tab.
