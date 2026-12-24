# Research: Games on the desktop

## 1. Can Pinball be built again?

**Decision**: yes. The source of the maintainer (`k4zmu2a/SpaceCadetPinball`, commit `cb9b7b8`, MIT) is built with
Emscripten 4.0.18 and a patch of our own. The trial patch is in [tools/pinball/web.patch](../../tools/pinball/web.patch).

It was built and played in Chromium on 2026-12-24, on the computer of the maintainer:

| Question                          | Prototype    | Trial build                                                                                      |
| --------------------------------- | ------------ | ------------------------------------------------------------------------------------------------ |
| Size of all files                 | 8.6 MB       | 3.5 MB                                                                                           |
| Download, everything compressed   | 5.3 MB       | 1.8 MB                                                                                           |
| Download, `.data` not compressed  | 6.4 MB       | 2.5 MB (limit of SC-002: 3 MB)                                                                   |
| Ready after opening, local server | –            | 0.2 to 0.5 s                                                                                     |
| Pictures per second               | –            | 60, with other pages playing at the same time                                                    |
| Pause                             | –            | the picture is the same after 1.5 s, also when the canvas was moved to another place in the page |
| End of a round, points, cheats    | not reported | reported; a round with `gmax` is marked                                                          |
| Tab, scrolling                    | –            | Tab leaves the game; the space bar does not scroll the page                                      |

**What the trial taught us**

- **WebGL can stop.** With several pages open the browser took the drawing context away and the table was gone. The software
  drawing of the library (`-sw`) does not have this problem and still reaches 60 pictures per second.
- **The library takes all keys of the page.** By default nothing could be typed in another field while the game was
  loaded, so Notepad would stop working. It has to listen to the canvas only.
- **The plunger sometimes misses.** It touches the ball for 25 ms after the key is released. A ball that lies still is not
  touched in every step, so 11 of 27 launches did nothing. With 100 ms, 0 of 14 missed. That is one
  line. Before it, 8 of 12 fast rounds reached the end; after it, all 12.
- **Some cheats go on in the next round** without being marked. "New game" has to switch them off.
- **A round takes minutes.** A function that plays on without drawing lets a test reach the end in seconds.

**Not tried**: other browsers than Chromium, how loud it is next to the error sounds, and whether it feels like the original
(SC-004, for the maintainer).

**Alternatives**: the files of the prototype (too big, no points, no pause); the online version of alula in a frame (another
site, no points, and the maintainer chose to host the files); writing a table of our own (not Space Cadet).

## 2. In the page or in a frame

**Decision**: a canvas in the page, not an `iframe` as in the prototype. One canvas and one program are kept for the whole
visit; the window only shows them.

**Why**: a frame swallows the mouse while a window is dragged over it, does not bring its window to the front when clicked,
and loads again when it is taken off the page, which happens on minimizing. A canvas can be taken off and put back.

**Consequence**: closing the window pauses the program and drops the round. Opening it again starts a new round at once,
without a download.

## 3. Where a round lives

**Decision**: outside the components, in a store with one round per window id. The desktop tells the store which windows
exist; rounds of closed windows are dropped.

**Why**: minimized windows are not drawn, so a round in a component would be lost. This leaves the window manager as it is.

**Alternatives**: keep minimized windows on the page but hidden (changes every window and existing tests); keep rounds in the
window reducer (it would run 60 times per second for Snake).

## 4. Pausing

**Decision**: one hook decides for all games. A running round pauses when its window is not active, is taken off the page, or
the page is hidden. Only "Continue" ends the pause. Time is added per picture, with at most 1 second per step, so sleep does
not count.

**Known detail**: during a pause Pinball releases its flippers and plunger, as the original does when it loses the focus.

## 5. Best results and the later leaderboard

**Decision**: a game calls `reportRound(round)`. Receivers sign up with `onRoundFinished`. The best results are the first and
now only receiver. See [contracts/games.md](./contracts/games.md).

**Storage**: `localStorage`, one entry per game and level: `best-results:<game>:<level>`. The list is read again just before
writing, so results of a second tab are kept. What cannot be read is left out.

**Alternatives**: a cookie (sent to the server with every request, against FR-025); the storage of the original game (other
form, and only for Pinball).

## 6. Random and repeatable

**Decision**: every game gets its random numbers from `Math.random`, passed in as a function. Component tests pass their own;
end-to-end tests replace `Math.random` before the page loads. Pinball gets one random number as its seed.

A round of Pinball is not exactly repeatable, because it also depends on when the pictures come. FR-021 does not ask it. Its
tests compare the reported points with those on the table, not with a fixed number.

**Why**: nothing in the site for tests only. The fast-forward of Pinball stays in the program; an end-to-end test reaches it by
changing the answer for `pinball.js` on its way to the browser.

**Note**: a visitor can call the fast-forward from the developer tools. That does not matter now; the spec already says that
a leaderboard cannot trust results.

## 7. Drawing the small games

**Decision**: normal page elements with the classes that every style already has: a closed square is a button of the style, the
field is a text field of the style, the snake has the text colour. No new parts in the 32 definitions.

**Why**: the look follows the style by itself, and the squares have names for screen readers. Expert has 480 squares, which is
no problem for the browser.

**Alternative**: a canvas; it would need colours per style and has no names.

**Numbers in Minesweeper** have the text colour, not the well-known colours: those are not readable on all 32 backgrounds.

## 8. Taking Pinball offline

**Decision**: `pinballIsOnline` in `config/games.ts`. The desktop leaves out the icon, and `next.config.ts` sends
`/pinball/*` to a page that does not exist, with a `beforeFiles` rewrite: those come before the files in `public/`.

**Note**: the files stay in the history of the repository. After a serious complaint they also have to be removed there.

## 9. Loading

**Decision**: `import()` of `/pinball/pinball.js` at the moment the window opens, left alone by the bundler
(`turbopackIgnore`). The program reports how much of its data has arrived; that is the progress bar. After a failure
everything is dropped, so "Try again" really starts again.

`proxy.ts` renews the session for every address that is no picture. `/pinball/` is added to the exceptions, so the files do
not wait for the database.
