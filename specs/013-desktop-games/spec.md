# Feature Specification: Games on the desktop

**Branch**: none; built directly on `Development` (constitution 1.4.0)

**Created**: 2026-12-24

**Status**: Draft, ready for the plan

**Input**: User description: "I want to add a variety of games. In an old prototype I had Space Cadet Pinball working; can you do that for me here too? Out of scope, but keep it in mind: global leaderboards."

**Issues**: #12 (playable, draggable, keyboard and mouse, local scoreboard). The global scoreboard of #12 stays open.

## Why

An old computer was also a place to play. Space Cadet Pinball is the game that many visitors remember from Windows, and it worked in the prototype of this site. A few small games next to it give visitors a reason to stay, and show that the site can hold real programs.

The games share one way to start, pause and report a result. That makes the next game cheap, and lets a global leaderboard be added later without changing the games.

## Clarifications

### Session 2026-12-24

- Q: Which games are in this spec? → A: Space Cadet Pinball and two small games, Minesweeper and Snake. Solitaire was in the first version and was taken out by the maintainer on the same day.
- Q: Where do visitors find the games? → A: Each game has its own icon on the desktop.
- Q: The table, pictures and sounds of Space Cadet belong to Microsoft and Maxis, and no licence to publish them was found. How is that handled? → A: Use the originals and name the owners, like the start logos. Pinball can be taken offline quickly after a complaint. The maintainer accepts the risk.

### Session 2026-12-25 (after the maintainer saw the first version)

- Q: Which name and which buttons does Pinball get? → A: It is called Space Cadet, and its window shows only the table, without buttons and without
  points of the site. What the visitor needs besides the game is in a menu under `Esc`.
- Q: What is the list called? → A: "High scores", in all games.
- Q: And the small games? → A: They stay as they are. The maintainer makes them again later (backlog R-6).

## Terms

- **Game**: Pinball, Minesweeper or Snake.
- **Small games**: Minesweeper and Snake, which are made for this project.
- **Round**: one time playing a game, from the start until it is won, lost or given up.
- **Result**: what a finished round is worth: points in Pinball and Snake, time in Minesweeper.
- **Level**: one of the three sizes of Minesweeper. The other games have one level.
- **Best results**: the five best results of a game, or of a level of Minesweeper, in this browser.
- **Visit**: from opening the site until the page is reloaded, left or closed.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Play Space Cadet Pinball (Priority: P1)

A visitor sees `Space Cadet.exe` on the desktop, opens it, and plays the table they know from Windows, with its own pictures and sounds.

**Why this priority**: This is the game the maintainer asked for. With the shared parts of story 2 it is worth releasing on its own.

**Independent Test**: Open the icon, start a round, use both flippers and the plunger, and play until the last ball is gone.

**Acceptance Scenarios**:

1. **Given** the desktop in any style, **When** the visitor opens `Space Cadet.exe`, **Then** a window opens that shows how far the game has loaded, and after that the table of Space Cadet.
2. **Given** a loaded table, **When** the visitor plays with only the keyboard or with only the mouse, **Then** the plunger and both flippers work.
3. **Given** a running round, **When** the visitor holds the plunger key and lets go, **Then** the ball is launched, and the original sounds are heard.
4. **Given** a running round, **When** the visitor presses the sound button, **Then** the game is silent until it is pressed again.
5. **Given** the last ball is gone, **When** the round ends, **Then** the points are shown, and "New game" starts again.
6. **Given** a visitor who never opens Pinball, **When** they use the rest of the site, **Then** nothing of the game is downloaded.
7. **Given** the game cannot be loaded, **When** the visitor opens it, **Then** the window says so and has a button to try again. The rest of the desktop works.

---

### User Story 2 - Leave a game and come back (Priority: P1)

A visitor is playing and wants to look at a project. The game waits for them.

**Why this priority**: The games live between other windows. Without this, a round is lost with every click next to the window.

**Independent Test**: Start a round, click another window, minimize the game, change the style, and check after each step that the round waits and goes on.

**Acceptance Scenarios**:

1. **Given** a running round, **When** another window becomes active, the game is minimized, or the visitor goes to another browser tab, **Then** the round pauses: nothing moves, the clock stops and there is no sound.
2. **Given** a paused round, **When** the visitor returns to the window, **Then** it shows "Paused", and the round goes on exactly where it was after they choose "Continue".
3. **Given** a running round, **When** the visitor changes the style, **Then** the round is still there.
4. **Given** a game that is open or minimized, **When** the visitor opens its icon again, **Then** that same window comes to the front and no second one opens.
5. **Given** a running round, **When** the visitor closes the window, **Then** the round is gone without a result, and opening the icon starts fresh.
6. **Given** an active game, **When** the visitor presses a key of that game, **Then** only the game reacts: the page does not scroll and no other window does anything.

---

### User Story 3 - See your best results (Priority: P2)

A visitor finishes a round and sees whether it is one of their five best in this game. On the next visit in the same browser the list is still there.

**Why this priority**: Beating your own result is why people play again. It is the local scoreboard of #12, and the base for a global leaderboard.

**Independent Test**: Finish rounds with different results, compare the list, reload the page and compare again.

**Acceptance Scenarios**:

1. **Given** a game without results, **When** the visitor opens "High scores", **Then** it says that there are none yet.
2. **Given** a finished round that belongs to the best five, **When** it ends, **Then** the list is shown with the new result marked.
3. **Given** five results, **When** a better one is added, **Then** the worst one disappears.
4. **Given** a list of best results, **When** the visitor reloads the page or returns later in the same browser, **Then** the list is the same.
5. **Given** a round of Pinball in which a cheat code of the original was used, **When** it ends, **Then** its points are shown but not added to the list.
6. **Given** a browser that does not allow storing, **When** the visitor plays, **Then** the list works during the visit and no error is shown.

---

### User Story 4 - Play Minesweeper (Priority: P2)

A visitor opens `Minesweeper.exe` and clears a field without hitting a mine, in the look of the chosen system.

**Why this priority**: After Pinball, this is the best-known game of old Windows. It shows the styles: every system gets its own field.

**Independent Test**: Win and lose a round on each level, with the mouse and with the keyboard.

**Acceptance Scenarios**:

1. **Given** a new field, **When** the visitor opens the first square, **Then** it is never a mine, and the clock starts.
2. **Given** a running round, **When** the visitor opens a square without mines around it, **Then** the squares around it open too, up to and including those with a number.
3. **Given** a closed square, **When** the visitor marks it with a flag, **Then** it cannot be opened until the flag is removed, and the number of mines left goes down by one.
4. **Given** a running round, **When** the visitor opens a mine, **Then** the round is lost, all mines are shown and there is no result.
5. **Given** a running round, **When** all squares without a mine are open, **Then** the round is won and the time is the result of that level.
6. **Given** the game, **When** the visitor chooses another level, **Then** a new field of that size appears.

---

### User Story 5 - Play Snake (Priority: P2)

A visitor opens `Snake.exe`, steers a snake to its food, and tries to become as long as possible.

**Why this priority**: The smallest game, and quick to understand. With points and speed it differs from Minesweeper.

**Independent Test**: Eat some food, check points, length and speed, and then hit a wall and the snake itself.

**Acceptance Scenarios**:

1. **Given** a new round, **When** the visitor presses a direction, **Then** the snake starts to move that way.
2. **Given** a moving snake, **When** it eats, **Then** it becomes one square longer, the visitor gets one point, and new food appears on an empty square.
3. **Given** a moving snake, **When** it hits a wall or itself, **Then** the round ends and the points are the result.
4. **Given** a moving snake, **When** the visitor presses the opposite direction, **Then** nothing happens.
5. **Given** two directions pressed quickly after each other, **When** the snake moves on, **Then** it makes both turns, one per step.

### Edge Cases

**All games**

- **Several games open**: only the active one runs. The others are paused.
- **"New game" during a round**: a new round starts at once, without a question. The old one gives no result.
- **Window dragged**: the round goes on while the window moves.
- **Computer goes to sleep**: the time asleep does not count.
- **Page reloaded during a round**: the round is gone; the best results stay.
- **Two equal results**: the older one stays above.
- **Site open in two tabs**: results of both tabs are in the list.
- **Stored results are damaged or changed by hand**: what cannot be read is left out, without an error.
- **Small browser window**: the limits of spec 004 apply. The games do not get smaller.
- **No projects, or the database cannot be reached**: the games are still there and work.

**Pinball**

- **Slow connection**: the window shows progress and can be minimized or closed while it loads. Closing stops the start of the game.
- **Opened again in the same visit**: it does not download again.
- **Browser that cannot run the game or blocks sound**: without sound the game works as usual; when it cannot run at all, the window says so.
- **Pinball taken offline**: its icon is gone, the other games are the same, and its results stay in the browser.

**Small games**

- **Minesweeper, more flags than mines**: allowed; the number of mines left goes below zero.
- **Snake fills the whole field**: the round ends as won, with the points as the result.

## Requirements _(mandatory)_

### Functional Requirements

**Icons and windows**

- **FR-001**: The desktop MUST have the icons `Space Cadet.exe`, `Minesweeper.exe` and `Snake.exe`, in this order, after `Notepad.exe` and before `DO NOT PRESS.exe`, in every style and also without projects. They open like all other desktop icons and are not in the GuusOS menu.
- **FR-002**: Every game MUST have one picture that is the same in every style, on the desktop, in the title bar and in the bar. Pinball uses its original icon; the others are drawn for this project.
- **FR-003**: Every game has one window at most, with an entry in the bar. In a browser window of 1280 × 720 or larger, it MUST fit completely between the bars, at every level.
- **FR-004**: Every game MUST have the buttons "New game" and "High scores", and a short explanation of its controls that the visitor can open. In Minesweeper and Snake they are above the field and follow the style. Pinball has none of them in sight: its window shows only the table, up to its border, as if the program runs there itself. `Esc` opens a menu over the table with "Continue", "New game", sound, the high scores and the controls. The same menu is there during every pause and after the last ball.

**Rounds**

- **FR-005**: A round MUST pause when its window is no longer active, is minimized, or the browser tab is hidden. During the pause nothing in the game changes, no time counts and there is no sound.
- **FR-006**: A paused game MUST show "Paused" and a "Continue" button. The field of Minesweeper MUST be covered, because its result is a time.
- **FR-007**: A round MUST stay exactly the same when its window is minimized and brought back, moved, or shown in another style. Closing the window ends it without a result.
- **FR-008**: The keys of a game MUST only work in the active game, and MUST NOT scroll the page or reach another part of the desktop. Tab MUST always leave the game, so that visitors with only a keyboard do not get stuck.
- **FR-009**: Every game MUST be completely playable with only the keyboard. Pinball and Minesweeper MUST also be completely playable with only the mouse.

**Pinball**

- **FR-010**: Pinball MUST be the original Space Cadet table, with its original pictures, sounds, rules and points, for one player.
- **FR-011**: The controls MUST be those of the original: `Z` and `/` or the left and right mouse button for the flippers, the space bar or the middle mouse button for the plunger, and `X`, `.` and the up arrow to push the table. The left and right arrow MUST also work the flippers, because `/` needs two keys on many keyboards.
- **FR-012**: The sounds MUST start on and MUST NOT be louder than the error sounds of spec 012. The choice for sound stays during the visit. The music stays off, as in the original.
- **FR-013**: Nothing of Pinball MAY be downloaded before the visitor opens it. While it loads, the window MUST show progress. When it fails, the window MUST say so and offer to try again.
- **FR-014**: The site MUST show one list of best results for Pinball, in the same way as for the other games. The list and the menus of the original MUST NOT appear next to it.
- **FR-015**: The maintainer MUST be able to take Pinball offline with one change in one place. After that its icon is gone, its files can no longer be downloaded, and nothing else changes.
- **FR-016**: `README.md` MUST name the owners of the original table, pictures and sounds, say that they are not covered by a licence of this project, and name the author and licence of the program that runs them.

**Small games**

- **FR-017**: The small games MUST take their look from the chosen style. No component may ask for the name of a style. All their pictures are drawn for this project. They make no sound.
- **FR-018**: Minesweeper MUST have the levels Beginner (9 × 9, 10 mines), Intermediate (16 × 16, 40 mines) and Expert (30 × 16, 99 mines), and starts with Beginner. The first square opened is never a mine.
- **FR-019**: In Minesweeper a click opens a square and a right-click sets or removes a flag. With the keyboard, the arrows move, Enter or the space bar opens and `F` flags. Numbers MUST be readable without seeing colours.
- **FR-020**: Snake MUST have a field of 20 × 20 squares and is steered with the arrows or with `W`, `A`, `S` and `D`. It starts at 6 squares per second and becomes 1 square per second faster after every 5 points, up to 14.
- **FR-021**: Minesweeper fields and Snake food MUST be random in every round. For tests it MUST be possible to repeat a round exactly; visitors cannot do that.

**Best results**

- **FR-022**: Every game MUST keep the five best results, Minesweeper per level: most points first in Pinball and Snake, shortest time first in Minesweeper. Each shows the result and the date. Times are shown to a tenth of a second.
- **FR-023**: Only a round that is played to the end counts: the last ball in Pinball, the end of the snake, and a won game of Minesweeper. A result of 0 points and a round with a cheat code do not count.
- **FR-024**: The lists MUST be kept in the browser of the visitor. When that is not possible, they stay for the visit and no error is shown.
- **FR-025**: Nothing about rounds or results MAY leave the browser in this spec: not to the server, the database or the visitor statistics. Visitors are not asked for a name.

**Prepared for global leaderboards**

- **FR-026**: Every game, also Pinball, MUST report a finished round in the same way and to one place, with: the game, the level, the result, how long was played without pauses, when it ended, and the version of the rules.
- **FR-027**: A game MUST NOT know what happens with its result. Adding a receiver, such as a global leaderboard, MUST NOT need a change in any game.
- **FR-028**: Every game MUST have a fixed name for storage that never changes, also when its title does. The version of the rules goes up when a change makes results incomparable, and only results of the current version are in the list.

**Quality**

- **FR-029**: All new texts MUST be in the central text file. The texts inside the picture of Pinball are the original ones.
- **FR-030**: Component tests MUST cover the rules of each small game, pausing, the order and limit of the best results, damaged and refused storage, results that do not count, and the report of a round by each game.
- **FR-031**: End-to-end tests MUST cover: every game opened from its icon and played to a result, with the mouse and with the keyboard; pausing and continuing; minimizing, changing the style and closing; best results after reloading; Pinball that loads, launches a ball and gives points; Pinball that fails to load; nothing of Pinball downloaded before opening; and Pinball taken offline. Existing tests that expect a fixed row of desktop icons MUST be changed.
- **FR-032**: Every new or changed end-to-end test MUST be sabotaged locally to prove that it fails for the intended reason, and this MUST be logged in the verification notes of this spec.
- **FR-033**: No Lighthouse score may be lower than before this spec, on every measured page. Performance may be at most 2 points lower, because it differs that much between equal runs.
- **FR-034**: When the spec is done, `docs/style-core.md`, `docs/backlog.md` and `README.md` MUST be up to date. The global leaderboard MUST be an item of its own in the backlog.

### Key Entities

- **Game**: a fixed name for storage, a title, a picture, its levels, whether more or less is better, and the version of its rules.
- **Round**: the state of one time playing. Exists only during the visit, and only while its window exists.
- **Finished round**: the report of FR-026. Has no name or other data of the visitor.
- **Best results**: at most five finished rounds per game and level. Exist only in the browser of the visitor.

## For the later leaderboard spec

These points are not built now, but the choices above take them into account.

- **Results can be faked.** Every game runs in the browser of the visitor, so a leaderboard cannot trust what it receives. That spec decides which checks are enough, for example limits per game, comparing the result with the time played, and removing results in the admin panel.
- **Old results are not sent by themselves.** They come from before any check, and the visitor did not agree to publish them.
- **A name is needed.** That spec decides on names, bad words, privacy and how long results stay.
- **It needs a change of the database**, which this spec does not.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: In 100% of the 32 styles, all three games open from their icon and fit completely on the screen at 1280 × 720.
- **SC-002**: On a connection of 10 Mbit/s, the table of Pinball is ready at most 5 seconds after opening the icon. At most 3 MB is downloaded for it.
- **SC-003**: Pinball runs at 50 pictures per second or more on the computer of the maintainer, also when five other windows are open.
- **SC-004**: The maintainer plays a round of Pinball and finds that ball, flippers, sounds and points are like the original.
- **SC-005**: After 100% of the ways to leave a game (another window, minimizing, another tab, another style), the round goes on exactly where it was, and the clock differs by at most 0.1 second.
- **SC-006**: A visitor with only a keyboard can open, play, finish and leave each of the three games.
- **SC-007**: 0 bytes of Pinball are downloaded and 0 sounds are heard without opening it.
- **SC-008**: 0 results are sent over the network.
- **SC-009**: A test receiver can be added that gets the finished rounds of all three games, with 0 changes in the games.
- **SC-010**: No Lighthouse score is lower than before, apart from the 2 points allowed for performance.

## Assumptions

- "Space marine pinball" in #12 is Space Cadet Pinball.
- Minesweeper and Snake are a choice of this spec: they are well known, fit old systems and need no licence.
- One picture per game for all styles, like `DO NOT PRESS.exe`: a picture per style would mean 96 icons.
- The window of Pinball gets the look of the style, but the table is the same everywhere, as a real program would be.
- The original had up to four players and menus. One player is enough here and keeps results comparable.
- "Continue" needs a click or key on purpose: a game that goes on by itself would cost a ball or a snake at once.
- There is no question before a new game or before closing. A round is short, and the original small games did not ask either.
- The games are called the same in every style, like the other apps.
- Keeping results needs no question for permission: they are only there for a function that the visitor uses, and do not follow anybody.
- Pinball cannot be made usable for blind visitors, because the original only draws pictures. Its window has an accessible name and explanation, and never traps the focus.
- Texts are in English only, and only the desktop is covered, as the constitution says.
- The spec is large. It may be committed in two complete parts: Pinball with the shared parts, then Minesweeper and Snake.

## Dependencies

- The windows and their limits (spec 004), the desktop icons (specs 005 and 012) and the style definitions (specs 007 and 009). Minimized windows are taken off the page, so a round has to be kept outside its window.
- Two rules of spec 012 change: the site may now also make the sounds of Pinball, and the desktop gets three more icons that are no projects.
- The files of Pinball in the prototype, `portfolio-fed.zip`. They work, but are a test build of about 5 MB when downloaded, and they do not report points.
- The source of that program, to build it again smaller and with a report of points, pausing and cheat codes. It is an open project under the MIT licence; the maintainer still has a copy. This was tried before the plan and works; see [research.md](./research.md).
- No change of the database is needed.

## Out of Scope

- **Global leaderboards**, names, accounts and sending results; see "For the later leaderboard spec".
- More players, music, other tables and changing the controls of Pinball.
- Sounds in the small games, and a general setting for sound or volume.
- Own levels and opening several squares at once in Minesweeper; levels and passing through walls in Snake.
- Saving a round for the next visit, and clearing the best results with a button.
- Playing on a phone (#30), full screen, and resizing the windows (#32).
- Solitaire and other games. Each gets its own small spec and uses the shared parts of this one.
