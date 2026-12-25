# Feature Specification: DO NOT PRESS and Notepad

**Branch**: none; built directly on `Development` (constitution 1.4.0)

**Created**: 2026-12-24

**Status**: Draft, ready for the plan

**Input**: User description: "Add some fun easter eggs. First a button with DO NOT PRESS: when you press it, about 10 windows spawn, all a bit further right and down from each other, with random error messages, and every window spawns with an error sound effect that resembles the OS style. After that a simple notepad application. It only needs to save for the user once, so if they leave and come back it doesn't need to still be there, unless that is trivial."

**Issues**: none

## Why

The portfolio imitates operating systems, so it should also be fun to play with. The first is a joke that shows off the windows and the styles. The notepad is the first app that a visitor can really use.

The two parts do not depend on each other. They share one spec because both are small and both add something to every style.

## Clarifications

### Session 2026-12-24

- Q: Where do visitors find the DO NOT PRESS button? → A: As an icon on the desktop, `DO NOT PRESS.exe`, which is opened like a project.
- Q: Where do the error sounds come from? → A: Mixed. Original sounds only where their licence allows it; all others are made for this project.
- Q: How do visitors get rid of the ten error windows? → A: One by one, with OK or with the close button (the red cross).
- Q: Are the joke messages the same in every style? → A: The general list everywhere, plus about six extra for each of Windows, Mac and Linux.
- Q: What does the picture of the icon look like in the 32 styles? → A: One picture of a red button, the same in every style.
- Q: Where do visitors open Notepad? → A: With an icon on the desktop, `Notepad.exe`, and not in the GuusOS menu.
- Q: What does the picture of `Notepad.exe` look like in the 32 styles? → A: One picture per style, in the way of that system.
- Q: Do the error windows appear in the bar? → A: No, like most real error messages.

## Terms

- **The icon** (in the parts about the error windows): `DO NOT PRESS.exe` on the desktop, with a picture of a red button.
- **Open an icon**: double-click it, or press Enter while it has the focus.
- **Kind**: one of the four groups of styles in the theme switcher: Windows, Mac, Linux and Various.
- **Error window**: a small window with a made-up error message, opened by the icon.
- **Series**: the ten error windows that appear when the icon is opened.
- **Visit**: from opening the site until the page is reloaded, left or closed.
- **GuusOS menu**: the menu that opens with the GuusOS button in the bar.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Open the icon that must not be pressed (Priority: P1)

A visitor sees a red button between the icons on the desktop, called `DO NOT PRESS.exe`, and opens it. Error windows pop up one after another, each a bit further to the right and down, until there are ten.

**Why this priority**: This is the easter egg. It is already funny without sound.

**Independent Test**: Open the icon, count the windows, compare their places and messages, and close them all.

**Acceptance Scenarios**:

1. **Given** the desktop in any style, **When** the visitor looks at the icons, **Then** `DO NOT PRESS.exe` is the last one, after all projects and `Notepad.exe`, with the same red button in every style.
2. **Given** the desktop, **When** the visitor opens the icon, **Then** ten error windows appear one after another, each further right and further down than the one before and in front of it.
3. **Given** a finished series, **When** the visitor reads the windows, **Then** all ten messages are different. The next series is another random choice.
4. **Given** open error windows, **When** the visitor presses OK or the close button of one, **Then** only that window closes and the front one of the others becomes active.
5. **Given** a visitor who only uses the keyboard, **When** they press Enter on the icon and then keep pressing Enter once the series is complete, **Then** the error windows close one by one from front to back, and the focus ends on the icon.
6. **Given** open apps and projects, **When** the visitor opens the icon and closes all error windows, **Then** those apps and projects are as they were before.
7. **Given** a Windows, Mac or Linux style, **When** the visitor opens the icon, **Then** at least two of the ten messages belong to that kind, and none belongs to another kind.
8. **Given** the icon, **When** the visitor clicks it once, **Then** it is only selected, like a project icon.

---

### User Story 2 - Hear the errors in the sound of the system (Priority: P2)

Every error window appears with an error sound that reminds the visitor of the chosen operating system: a chime in Windows XP, a plain beep in a system from the eighties, something else again on a Mac.

**Why this priority**: The sounds make the joke much better, but the windows work without them.

**Independent Test**: Open the icon in several styles and listen. Check that ten sounds were started, and that they belong to the chosen style.

**Acceptance Scenarios**:

1. **Given** any style, **When** the visitor opens the icon, **Then** the error sound of that style starts with each of the ten windows.
2. **Given** a finished series, **When** the visitor chooses a style with another sound and opens the icon again, **Then** the new sound is heard.
3. **Given** a visitor who does not open the icon, **When** they use the rest of the site, **Then** they never hear a sound.
4. **Given** a browser that blocks sound or cannot play it, **When** the visitor opens the icon, **Then** all ten windows appear as usual, without a real error.

---

### User Story 3 - Write something in the notepad (Priority: P1)

A visitor opens `Notepad.exe` on the desktop and types. The text stays during the whole visit, whatever they do with the window.

**Why this priority**: This is the second half of the request, and it stands on its own.

**Independent Test**: Open Notepad, type, then minimize, close, open again and change the style, and check the text after each step.

**Acceptance Scenarios**:

1. **Given** the desktop in any style, **When** the visitor looks at the icons, **Then** `Notepad.exe` is there, after all projects and before `DO NOT PRESS.exe`. The GuusOS menu is the same as before, without Notepad.
2. **Given** the icon, **When** the visitor opens it, **Then** a window opens with one empty text field that fills it, and the visitor can type right away.
3. **Given** text in the notepad, **When** the visitor minimizes the window and brings it back, closes it and opens it again, or changes the style, **Then** exactly the same text is there.
4. **Given** a notepad that is open behind another window or minimized, **When** the visitor opens its icon again, **Then** that same window comes to the front and no second one opens.
5. **Given** more text than fits, **When** the visitor types on, **Then** the field scrolls and the window keeps its size.
6. **Given** any style, **When** the visitor opens the notepad, **Then** its window, field, scrollbar and icon belong to that style.

---

### User Story 4 - Find the text again on the next visit (Priority: P3)

A visitor comes back later on the same computer and finds their text still in the notepad.

**Why this priority**: The maintainer wants this only when it is trivial. It is: the browser itself can remember the text, without the database or an account. If it turns out to be more work than expected, this story is dropped without changing the others.

**Independent Test**: Type a text, reload the page, open Notepad and compare.

**Acceptance Scenarios**:

1. **Given** text in the notepad, **When** the visitor reloads the page or returns later in the same browser and opens Notepad, **Then** the text is there.
2. **Given** a visitor who removed all text, **When** they return, **Then** the notepad is empty.
3. **Given** a browser that does not allow storing, **When** the visitor uses the notepad, **Then** it works during the visit and shows no error.

### Edge Cases

**The icon and the error windows**

- **Opened again during a series**: nothing happens. The running series goes on.
- **Opened again after a series**: the error windows that are still open close, and a new series starts. There are never more than ten.
- **Error window closed during a series**: the series goes on to the tenth window. The closed one does not come back.
- **Style changed while error windows are open**: they take the new look, like every window. Their messages stay, also those of the previous kind.
- **Error window behind another window**: the visitor finds it by moving or minimizing that window. Opening the icon again also replaces it.
- **Small browser window**: the limits of spec 004 apply, so every error window can still be reached and closed. They may cover each other more.
- **No projects, or the database cannot be reached**: this icon and `Notepad.exe` are still there and work.
- **Many projects**: both icons take the next free places, like more projects.
- **Page reloaded**: the error windows are gone.
- **Slow connection**: the windows do not wait for the sound.

**The notepad**

- **Very long text**: at 100,000 characters no more can be added. Of a longer pasted text, the part that fits is kept.
- **Text with special signs**: signs such as `<` and `&`, emoji and empty lines come back exactly as typed.
- **Pasted text with formatting**: only the plain text is kept.
- **Site open in two tabs**: each tab keeps its own text during the visit. The text that was changed last is the one that is found on the next visit.
- **Shared computer**: the next user of the same browser can read the text. Removing the text also removes it from the browser.

## Requirements _(mandatory)_

### Functional Requirements

**The icon**

- **FR-001**: The desktop MUST have an icon with the name `DO NOT PRESS.exe`, as the last icon, after all projects and `Notepad.exe`. It is there in every style, also without projects.
- **FR-002**: Its picture MUST be a red button, drawn for this project and the same in every style. The name, the size and the look when selected follow the style, like those of project icons.
- **FR-003**: The icon MUST open like a project icon: a double-click opens it and one click only selects it. Enter MUST open it too. Today Enter only selects a desktop icon, so projects cannot be opened with the keyboard. This MUST be corrected for all desktop icons.

**The error windows**

- **FR-004**: Opening the icon MUST show exactly ten error windows, one after another. The first appears at once, and all ten are there within 2 seconds.
- **FR-005**: Every next window MUST be the same distance further right and further down, so that part of the title bar of each window stays visible. In a browser window of 1280 × 720 or larger, all ten MUST fit completely between the bars.
- **FR-006**: Every error window MUST have a title, an error symbol, a message and an OK button, in the look of the chosen style. Styles may share an error symbol. No component may ask for the name of a style.
- **FR-007**: The messages MUST be chosen at random, without repeats within a series, from a general list of at least 20. In styles of the kinds Windows, Mac and Linux, about six messages of that kind are added, and each series MUST hold at least two of them. Styles of the kind Various use only the general list. The kind MUST come from the definition of the style.
- **FR-008**: The messages MUST be clearly a joke. They MUST NOT ask for data or money, warn about viruses or hacking, contain a link, or say that something of the visitor was really lost or damaged.
- **FR-009**: Error windows MUST close one by one, with OK and with the close button of the title bar, and can be dragged like other windows. Like real error messages they have no minimize button and no entry in the bar.
- **FR-010**: Error windows MUST NOT block the rest of the desktop, and MUST NOT close, move or change other windows.
- **FR-011**: While a series is running, the focus MUST stay where it is. When the series is complete, the focus moves to the OK button of the front window, unless the visitor has moved it elsewhere in the meantime. When that window closes, the focus goes to the OK button of the next one, and after the last one to the icon.
- **FR-012**: There MUST never be more than ten error windows. Opening the icon during a series does nothing; opening it after a series replaces the windows that are left.

**The sounds**

- **FR-013**: The error sound of the chosen style MUST start with each error window, at most 0.1 second apart from it.
- **FR-014**: Every style MUST have an error sound that resembles that of its system. Styles may share a sound when their real systems sounded alike. There MUST be at least ten different sounds, and the sound of a style MUST be part of its definition.
- **FR-015**: An original sound MAY be used only when its licence allows use on a public website. All other sounds MUST be made for this project and only resemble the original. The source and licence of every original sound MUST be in `README.md`.
- **FR-016**: The sounds MUST be about equally loud in every style, not louder than a normal system sound, and not distorted when they overlap. The last one MUST have ended 3 seconds after opening the icon.
- **FR-017**: The site MUST NOT make a sound for any other reason than the error windows.
- **FR-018**: When a sound cannot be played, the windows MUST still appear, without a message about it.
- **FR-019**: The sounds MUST NOT make the first load of the page slower.

**The notepad**

- **FR-020**: The desktop MUST have an icon with the name `Notepad.exe`, after all projects and before `DO NOT PRESS.exe`, in every style and also without projects. It opens as FR-003 says. Notepad MUST NOT be in the GuusOS menu and is not open on startup. It has one window at most, with an entry in the bar; opening the icon again brings that window to the front.
- **FR-021**: The window MUST hold one text field for plain text over several lines, with an accessible name. It has no menus and no save button. When the visitor opens the icon, the cursor MUST be in this field.
- **FR-022**: The text MUST stay exactly the same during the visit when the window is minimized, closed and opened again, moved, or shown in another style.
- **FR-023**: The text MUST be kept in the browser of the visitor, without an action of the visitor, and be there on the next visit in that browser. When that is not possible, it stays for the visit and no error is shown.
- **FR-024**: The text MUST NOT leave the browser: not to the server, the database or the visitor statistics.
- **FR-025**: The field MUST hold at most 100,000 characters.
- **FR-026**: Tab MUST leave the text field, so that visitors with only a keyboard do not get stuck.
- **FR-027**: Every one of the 32 styles MUST have its own Notepad icon in the way of that system, by the rules for icons in `docs/style-core.md`. The desktop, the title bar and the bar show the same icon. The icons are drawn for this project.

**Quality**

- **FR-028**: All new texts, the error messages included, MUST be in the central text file.
- **FR-029**: Component tests MUST cover the new logic: number, order and places of the error windows, messages without repeats and with those of the right kind, opening the icon during and after a series, which window becomes active after closing, sound that fails, and keeping the text of the notepad. A test MUST check that every style has an error sound and a Notepad icon.
- **FR-030**: End-to-end tests MUST cover: a full series with mouse and with keyboard, closing all windows with OK and with the close button, the sound of the chosen style starting ten times, windows without sound, both icons in every style and without projects, opening a project with Enter, and the text of the notepad after minimizing, closing, changing the style and reloading. Existing tests that expect only project icons on the desktop MUST be changed.
- **FR-031**: Every new or changed end-to-end test MUST be sabotaged locally to prove that it fails for the intended reason, and this MUST be logged in the verification notes of this spec.
- **FR-032**: No Lighthouse score may be lower than before this spec, on every measured page. Performance may be at most 2 points lower, because it differs that much between equal runs.
- **FR-033**: When the spec is done, `docs/style-core.md`, `docs/backlog.md` and `README.md` MUST be up to date.

### Key Entities

- **Error message**: a title and a text, general or of one kind. Fixed, part of the texts of the site.
- **Error window**: one message in one place on the desktop. Exists only during the visit.
- **Error sound**: a short sound that belongs to one or more styles. Made for this project, or an original with a source and a licence.
- **Note**: the one text of the visitor in the notepad. Exists only in the browser of the visitor.

## Proposed Error Messages

A first version, which the maintainer can change at any time.

**General, in every style**

| Title               | Message                                                           |
| ------------------- | ----------------------------------------------------------------- |
| Error               | You pressed it. Why did you press it?                             |
| Reading error       | The user could not read "DO NOT PRESS".                           |
| Error 418           | This computer is a teapot.                                        |
| Keyboard not found  | Press any key to continue.                                        |
| Success             | The operation failed successfully.                                |
| coffee.exe          | Out of coffee. The developer cannot continue.                     |
| Error               | Something happened.                                               |
| Unknown error       | We know exactly what went wrong, but we would rather not say.     |
| Works on my machine | This error does not occur on the computer of the developer.       |
| Error 404           | The error message was not found.                                  |
| Low patience        | The system is running out of patience. Close some error messages. |
| Printer             | PC LOAD LETTER. Nobody knows what it means.                       |
| Loop error          | To fix this error, see "Loop error".                              |
| Semicolon           | A semicolon is missing. It was last seen on line 42.              |
| Time error          | This error was planned for tomorrow.                              |
| Duck not found      | The rubber duck did not answer. Explain the problem again.        |
| Update              | Installing update 1 of 4,096. Do not turn off your chair.         |
| Too many windows    | Have you tried opening a door?                                    |
| Button              | The button has reported you to the other buttons.                 |
| Error               | This error has no message. Please think of one yourself.          |
| Permission needed   | You need permission from Guus to press this button. Guus said no. |
| Task failed         | Could not stop you from pressing the button.                      |

**Extra in Windows styles**

| Title             | Message                                                                     |
| ----------------- | --------------------------------------------------------------------------- |
| Illegal operation | This program has performed an illegal operation. The police are not coming. |
| Blue screen       | The blue screen is being painted. Please wait.                              |
| Missing file      | fun.dll was not found. Please install more fun.                             |
| Restart needed    | You moved the mouse. Restart Windows to apply this change.                  |
| Not responding    | This error message is not responding.                                       |
| Assistant         | It looks like you are pressing a button. Would you like help with that?     |

**Extra in Mac styles**

| Title              | Message                                                     |
| ------------------ | ----------------------------------------------------------- |
| Bomb               | Sorry, a system error occurred. The bomb is only a drawing. |
| Think different    | You did. That was the problem.                              |
| Error -39          | End of file. The file had a good life.                      |
| Beach ball         | The beach ball has gone to the beach.                       |
| It just works      | Except this time.                                           |
| Wrong mouse button | Please use the only mouse button.                           |

**Extra in Linux styles**

| Title              | Message                                                          |
| ------------------ | ---------------------------------------------------------------- |
| Kernel panic       | The kernel panicked. It is breathing into a paper bag now.       |
| Permission denied  | You are not in the sudoers file. This incident will be reported. |
| Segmentation fault | Core dumped. Please clean the floor.                             |
| Dependencies       | This error needs libregret 2.0, but 1.9 is installed.            |
| Manual             | No manual entry for "do not press".                              |
| vim                | You are in vim now. Good luck getting out.                       |

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: In 100% of the 32 styles, opening the icon once gives ten windows with ten different messages within 2 seconds, all fully on the screen at 1280 × 720.
- **SC-002**: In 100% of the styles, each of the ten windows comes with the error sound of that style, and it is quiet 3 seconds after opening the icon.
- **SC-003**: The maintainer listens to the sounds of Windows XP, Windows 95, classic Mac OS, a modern Mac, a Linux system and an Amiga, and finds that each fits its system and differs from the others.
- **SC-004**: A visitor with only a keyboard can start a series and close all ten windows with no other key than Enter once the icon has the focus.
- **SC-005**: 0 sounds are heard without opening the icon.
- **SC-006**: A text of 100,000 characters is exactly the same after minimizing, closing and opening, changing the style and reloading.
- **SC-007**: 0 characters of the notepad are sent over the network.
- **SC-008**: No Lighthouse score is lower than before, apart from the 2 points allowed for performance.

## Assumptions

- "About 10" is exactly ten, so that it can be tested.
- Spec 005 took all icons except those of projects off the desktop. `Notepad.exe` and `DO NOT PRESS.exe` are the only exceptions, by decision of the maintainer. They are desktop icons and no projects: they are not in the admin panel, the database or the text for search engines.
- "The red cross" is the close button of each style. In many systems it has another colour or place; it keeps the look of its style.
- At least two messages of the own kind per series is a choice of this spec, so that visitors notice the difference.
- Error windows have no entry in the bar, because ten more entries would make all names there unreadable.
- There is no button to close all error windows at once and no switch for sound. The visitor was warned; the volume of the browser or computer still works.
- The rule of spec 005, that the focus goes back to the GuusOS button, is about apps in the menu. It does not apply to Notepad.
- The app is called "Notepad" in every style, like the other apps, also where the real system used another name.
- Keeping the text needs no question for permission: it is only there for a function that the visitor uses, and does not follow anybody.
- Which style gets which sound is decided in the plan, after looking up how the real systems sounded.
- Texts are in English only, and only the desktop is covered, as the constitution says.

## Dependencies

- The windows and their limits (spec 004), the desktop icons (spec 005) and the style definitions (specs 007 and 009).
- No change of the database is needed.

## Out of Scope

- Sounds for anything else: starting up, opening or closing windows, menus or clicks.
- A setting for sound or volume.
- Error messages of their own for single styles or for the kind Various, crash screens such as a blue screen, and other easter eggs.
- Several notes, file names, opening, saving or downloading files, printing, searching, formatting and a menu bar in the notepad.
- Keeping notes in the database or sharing them between computers.
- Resizing the windows (#32).
