# Feature Specification: Project Layouts and Pictures

**Branch**: none; built directly on `Development` (constitution 1.3.0)

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Project windows: layout set in admin, and multiple pictures. Today a project window shows Landscape / Block / Mobile buttons to every visitor. They look like a development tool, the choice is not saved, and every project opens in Landscape even when its picture does not fit. A project also has only one picture. I want to choose the layout per project in the admin panel, and give a project several pictures, including GIFs, that visitors can browse in a carousel." The full list of wishes is worked out in the requirements below.

**Issues**: resolves #51 (F-13, project window layout buttons)

## Clarifications

### Session 2026-12-24

- Q: Should every visitor be able to stop a GIF, or only visitors who ask for less motion? → A: Everyone. A GIF starts by itself, or stopped for visitors who ask for less motion, and always has a play/stop button.
- Q: How should the site know that a picture is a GIF that moves? → A: Its address ends in `.gif`.
- Q: When should the next picture of an open project be loaded? → A: One ahead: as soon as the current picture is there, the next one is loaded.
- Q: What should happen when the admin closes the project form with unsaved changes? → A: The site asks first whether to discard them. Without changes the form closes at once.
- Q: May the admin save a picture with a valid, allowed address that does not load in the preview? → A: Yes. The preview gives a clear warning, and saving works.
- Q: What should a visitor see after stopping a GIF? → A: Its first image. Play starts it from the beginning. (Changed during planning: freezing it in place would need our own GIF player, see research R1.)
- Q: How does the admin change the order of the pictures? → A: With a move up and a move down button at each picture. No dragging.
- Q: How is a picture shown that is smaller than the picture area? → A: At its real size, in the middle, with empty space around it.

## Terms

- **Layout**: how a project window arranges its pictures and text. Landscape is for wide pictures, block for square ones and mobile for tall phone screenshots.
- **Picture list**: the pictures of one project, in the order the admin chose. It can be empty.
- **Cover**: the first picture in the list.
- **Carousel**: the part of the project window that shows one picture at a time when there are several, with a previous button, a next button and the position. The play/stop button of a GIF is not part of it.
- **Picture area**: the space in the project window that is reserved for the picture. Its size depends on the layout only.
- **Allowed address**: a secure web address (https) at a place the site may load pictures from. Today these are Cloudinary and the site's own file storage.
- **GIF**: a picture whose address ends in `.gif`, in small or capital letters and without counting anything after a `?` or `#`.
- **Less motion**: the setting in a visitor's operating system that asks for fewer animations.
- **Database change**: the step, done by hand by the maintainer, that prepares a database for this spec.

## Current Situation

- Every project window has Landscape, Block and Mobile buttons above its content. The choice is lost when the window closes, and every window opens in landscape.
- A project has one picture. Landscape and block cut off the parts that do not fit; only mobile shows the whole picture.
- A project without a picture has no layout of its own: the window still reserves space for the picture.
- Escape and the close button close the admin form at once and throw away what was typed.
- When saving fails, the admin form shows a message but empties the fields that were changed.
- The admin form has one text field for the picture address. It accepts any text, including an address the site cannot load.
- The admin list and grid show the picture of the project, or a neutral symbol when there is none.
- The live database is changed by hand. The test database has the same structure and is reset to a fixed set of three projects before each end-to-end run. Each of them has one picture.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open a project in the layout that fits (Priority: P1)

The admin chooses a layout for each project. A visitor who opens the project sees that layout at once, without buttons that look like a development tool.

**Why this priority**: It solves the issue this spec is about (#51) and already has value with one picture per project.

**Independent Test**: Give three projects a different layout in the admin panel, open each one on the desktop, and check the layout and that the buttons are gone.

**Acceptance Scenarios**:

1. **Given** a project with the layout landscape, block or mobile, **When** a visitor opens it, **Then** the window shows that layout from the first moment.
2. **Given** any project window, **When** the visitor looks at it, **Then** there are no layout buttons.
3. **Given** the form for a new project, **When** the admin opens it, **Then** landscape is chosen.
4. **Given** an existing project, **When** the admin chooses another layout, saves and reloads, **Then** the form shows the new layout, and the project opens in it on the desktop.
5. **Given** a project that existed before this change, **When** a visitor opens it, **Then** it opens in landscape with the picture it had.

---

### User Story 2 - Browse the pictures of a project (Priority: P1)

A visitor opens a project with several pictures and looks through them, with the mouse or the keyboard, while the rest of the window stays still.

**Why this priority**: This is the other half of the request, and what visitors will notice most.

**Independent Test**: Open the test project with several pictures and go through all of them in both directions, once with the mouse and once with the keyboard.

**Acceptance Scenarios**:

1. **Given** a project with five pictures, **When** a visitor opens it, **Then** the first picture is shown with a previous button, a next button and the position "1 / 5".
2. **Given** the last picture, **When** the visitor chooses next, **Then** the first picture is shown. **Given** the first picture, **When** they choose previous, **Then** the last one is shown.
3. **Given** a visitor who only uses the keyboard, **When** they reach a carousel button with Tab and press Enter or Space, **Then** the picture changes and the keyboard focus stays on that button.
4. **Given** the keyboard focus on a carousel button, **When** the visitor presses the left or right arrow key, **Then** the previous or next picture is shown.
5. **Given** a carousel that nobody touches, **When** time passes, **Then** the same picture stays.
6. **Given** pictures with different shapes, **When** the visitor changes picture, **Then** each picture is shown completely and in its own proportions, and the buttons, the text and the window keep their place and size.
7. **Given** a project with one picture, **When** a visitor opens it, **Then** the picture is shown without previous and next buttons or a position.
8. **Given** two open project windows with several pictures, **When** the visitor changes the picture in one, **Then** the other keeps its own.
9. **Given** any theme, **When** the visitor looks at the carousel, **Then** its controls look like the other controls of that theme.

---

### User Story 3 - Manage the pictures of a project (Priority: P1)

The admin adds, removes and reorders pictures in the project form, and sees each one before saving.

**Why this priority**: Without it no project can get more than one picture.

**Independent Test**: Add three pictures to a project, change their order, remove one, save, reload, and compare the form, the admin list and the desktop.

**Acceptance Scenarios**:

1. **Given** the project form, **When** the admin adds a picture with an allowed address, **Then** its preview appears next to it, also for a GIF.
2. **Given** a project with several pictures, **When** the admin changes the order, removes one, saves and reloads, **Then** the form and the project window show the new list in the new order.
3. **Given** a changed first picture, **When** the project is saved, **Then** the admin list and grid show that picture as the cover.
4. **Given** a picture with a description, **When** a visitor with a screen reader reaches it, **Then** the description is read. **Given** one without, **Then** the project title and the position are read.
5. **Given** an address that is invalid or not allowed, **When** the admin saves, **Then** nothing is saved, a message at that picture says what is wrong, and everything the admin typed is still in the form.
6. **Given** someone who is not an admin, **When** they try to change a layout or a picture list without using the form, **Then** the server refuses it and nothing changes.
7. **Given** a form with unsaved changes, **When** the admin presses Escape or the close button, **Then** the site asks whether to discard them, and after the answer no everything is still there.
8. **Given** an admin who only uses the keyboard, **When** they add, reorder and remove pictures, **Then** every step works, and the focus never gets lost.

---

### User Story 4 - Existing projects survive the change (Priority: P1)

The maintainer prepares the live database and releases the new version. Visitors notice nothing until the new version is there, and no project loses its picture.

**Why this priority**: The live database is changed by hand. A wrong order could empty the portfolio.

**Independent Test**: Do the database change on a database with projects made by the old version, check that the old version still works on it, then start the new version and compare every project.

**Acceptance Scenarios**:

1. **Given** the live site in its old version, **When** the database change is done, **Then** visitors and the admin can use the old version as before.
2. **Given** the changed database, **When** the new version is released, **Then** every project has the picture it had as the first in its list, and the layout landscape.
3. **Given** a project without a picture, **When** the database is changed, **Then** its picture list is empty.
4. **Given** the new version is live, **When** the maintainer goes back to the old version, **Then** the old version works without undoing the database change, and shows the cover of every project that has one.
5. **Given** a database that was already changed, **When** the maintainer runs the same change again, **Then** nothing is lost or doubled.

---

### User Story 5 - Moving pictures under control (Priority: P2)

A GIF shows a project in action. Every visitor can stop it, and for visitors who ask for less motion it only starts when they want.

**Why this priority**: GIFs are part of the request, but the carousel already has value with still pictures.

**Independent Test**: Open the test project with a GIF, once with the normal system setting and once with less motion.

**Acceptance Scenarios**:

1. **Given** the normal system setting, **When** the visitor reaches a GIF, **Then** it plays, and a stop button is shown.
2. **Given** a playing GIF, **When** the visitor chooses stop, **Then** its first image is shown and nothing moves, and the same button starts it again from the beginning.
3. **Given** less motion, **When** the visitor reaches a GIF, **Then** its first image is shown, nothing moves, and there is a play button.
4. **Given** less motion, **When** the visitor chooses play, **Then** the GIF plays, and the same button stops it.
5. **Given** less motion and a GIF that was started, **When** the visitor goes to another picture and back, **Then** it does not move until they choose play again.

---

### User Story 6 - Missing and broken pictures (Priority: P2)

A visitor never sees an empty frame or a broken picture symbol.

**Why this priority**: Pictures come from another service and can disappear. It is a safety net next to the main flows.

**Independent Test**: Open a project without pictures, and a project of which one picture cannot be loaded.

**Acceptance Scenarios**:

1. **Given** a project without pictures, **When** a visitor opens it in any layout, **Then** the window shows the title, the text and the other details, without a frame, controls or an error.
2. **Given** several pictures of which one fails to load, **When** the visitor reaches it, **Then** a short message is shown in the picture area, and previous and next still work.
3. **Given** one picture that fails to load, **When** the visitor opens the project, **Then** the same message is shown and the text stays readable.

### Edge Cases

- **GIF stopped by the visitor**: after going to another picture and back, it starts again as it did the first time: playing, or stopped with less motion.
- **Only picture is a GIF**: the play/stop button is shown, without the previous and next buttons and the position.
- **Two pictures**: previous and next lead to the same picture. Both buttons stay.
- **Fast clicking**: the picture and the position always belong together, also when an earlier picture finishes loading later.
- **Next picture loaded ahead**: it does not play, is not announced and shows no message until the visitor goes to it, also when it fails to load.
- **Slow picture**: the picture area keeps its size while loading. The previous picture is not shown with the new position.
- **Very wide, very tall or very small picture**: it is shown completely, with empty space around it where needed. A small picture is not enlarged.
- **Same address twice**: allowed. Each entry has its own place and description.
- **Minimized window or changed theme**: the window keeps its current picture. After closing and opening the project again, it starts with the first one.
- **Project changed in the admin panel while a window is open**: the open window keeps what it had. The next page load shows the change.
- **Empty address in the list**: refused with a message at that picture, like an invalid one.
- **Allowed address without a working picture**: the preview warns that the picture does not load. Saving works, because the other service may be down for a moment.
- **Existing picture at an address that is not allowed**: it stays in the list. Visitors see the message for a broken picture, and the admin sees the message about the address when saving the project.
- **Saving fails** for another reason, such as a lost connection: nothing is saved halfway and the form keeps everything that was typed.
- **Admin form open during the release**: saving may fail once with the general message. After reloading it works.
- **A long picture list** (20 or more): the form and the carousel keep working.

## Requirements *(mandatory)*

### Functional Requirements

**Layout**

- **FR-001**: Every project MUST have exactly one layout: landscape, block or mobile. New projects MUST start with landscape.
- **FR-002**: A project window MUST open in the layout of its project. The layout buttons and their texts MUST be removed.

**Pictures in the project window**

- **FR-003**: With several pictures, the window MUST show one at a time, starting with the first, with a previous button, a next button and the position (such as "2 / 5"). After the last MUST come the first, and before the first the last.
- **FR-004**: With one picture, the window MUST show it without carousel controls. Without pictures, it MUST show the project's text without a frame, controls or an error.
- **FR-005**: The buttons MUST work with a click, Enter and Space. With the focus on a carousel button, the left and right arrow keys MUST show the previous and next picture. The focus MUST stay where it is, and the arrow keys MUST NOT change other windows.
- **FR-006**: The carousel MUST NOT move on by itself.
- **FR-007**: A picture in the project window MUST NOT be cropped or stretched, in any layout and also when it is the only one. A picture larger than the picture area MUST be made smaller until it fits; a smaller one MUST be shown at its real size. Both MUST be in the middle of the picture area.
- **FR-008**: Changing, loading or failing to load a picture MUST NOT move or resize the controls, the text or the window.
- **FR-009**: Each open project window MUST keep its own current picture until it is closed, also when it is minimized or the theme changes.
- **FR-010**: Dragging a window MUST keep working as it does now. Using the carousel MUST NOT move the window.
- **FR-011**: A picture that fails to load MUST be replaced by a short message in the picture area. The other pictures MUST stay reachable.
- **FR-012**: The look of the carousel controls and the play/stop button MUST be part of the theme, so a new theme brings its own without other changes (constitution principle II). In Win98, WinXP and classicMac the contrast between their text or symbols and the background behind them MUST be at least 4.5:1.

**GIFs**

- **FR-013**: Every GIF MUST have one button that stops and starts it, with the mouse and the keyboard, also when it is the only picture. A GIF MUST play when it is shown, except for visitors who ask for less motion: for them it MUST NOT move until they choose play. A GIF that is stopped or has not played yet MUST show its first image, in the same place and size, and MUST start from the beginning when it is played. Other pictures MUST NOT have this button.

**Accessible names**

- **FR-014**: A picture MUST have its description as its text for screen readers. Without a description, that is the project title and the position; with one picture, the project title alone.
- **FR-015**: The carousel and its buttons MUST have clear names, and a change of picture MUST be announced to screen readers.

**Admin**

- **FR-016**: The project form MUST have a choice between the three layouts that shows the saved layout.
- **FR-017**: The form MUST replace the single picture field by a list in which the admin can add, remove and reorder pictures by address, each with a preview and an optional description. Each picture MUST have a move up, a move down and a remove button. The first picture MUST NOT be able to move up, and the last MUST NOT be able to move down. All of this MUST work with mouse and keyboard, with names that say which picture a button belongs to. After adding a picture, the focus MUST be in its address field. After moving one, it MUST stay with that picture. After removing one, it MUST go to the next picture, or to the previous one or the add button when there is none.
- **FR-018**: The admin list and grid MUST show the cover, or the neutral symbol of today when there are no pictures.
- **FR-019**: An empty, invalid or not allowed address MUST be refused with a message at that picture that says what is wrong. When several pictures are wrong, each MUST have its own message. A picture with an allowed address that does not load MUST get a clear warning in its preview, and MUST NOT block saving.
- **FR-020**: After a refused or failed save, everything the admin typed MUST still be in the form, including the other fields. A save MUST store the whole change or nothing.
- **FR-021**: Closing the project form, with Escape or the close button, MUST ask for confirmation when any field, the layout or the picture list differs from when the form was opened. Without changes, and after a successful save, it MUST close without a question.
- **FR-022**: The server MUST check the admin, the layout and every address itself for each change, as with the other project changes, and MUST NOT trust the form.
- **FR-023**: The list of allowed places MUST be kept in one place, so what the form accepts and what the site can load never differ.
- **FR-024**: Visitors MUST NOT be able to read the pictures or descriptions of hidden projects.

**Existing data and release**

- **FR-025**: The database change MUST give every existing project the layout landscape and its current picture as the only one in its list. A project without a picture MUST get an empty list.
- **FR-026**: The database change MUST only add to the database. Everything the old version uses MUST stay and keep working. It MUST be safe to run more than once: a repeat MUST NOT double pictures or overwrite a list that was changed in the new version.
- **FR-027**: As long as the old picture field exists, the new version MUST keep it equal to the cover, and empty when there are no pictures, so going back to the old version works without a database change.
- **FR-028**: The database change MUST be stored in the repository as a migration file, together with a check that lists every project whose layout or first picture is not as expected. `supabase/README.md` and the pull request MUST describe the steps of "Release Order" below.
- **FR-029**: The test database MUST get the same change. Its fixed set of projects MUST have at least one project with one picture, one with several including a GIF and different shapes, and one without pictures. Together the visible projects MUST cover all three layouts. The hidden project MUST stay.

**Quality**

- **FR-030**: Component tests MUST cover the three layouts, no, one and several pictures, both directions past the ends, the keyboard, recognizing a GIF, stopping it and starting it from the beginning, less motion, a broken picture, a picture larger and one smaller than the picture area, loading one picture ahead and no more, the texts for screen readers, the picture list in the form, its messages, the warning for a picture that does not load, closing the form with and without changes, and that every theme defines the carousel controls. Tests of the server logic MUST cover the refusal of non-admins, unknown layouts and wrong addresses, and the conversion of the picture list to and from the database.
- **FR-031**: End-to-end tests MUST cover each layout, the carousel with the mouse and with only the keyboard, two project windows with their own picture, a GIF that plays, is stopped and is started again, a GIF with less motion, a broken picture, a project without pictures, a desktop that loads no project pictures before a project is opened, and dragging a window with a carousel. For the admin they MUST cover choosing a layout, adding, reordering and removing pictures, saving, reloading and seeing the result on the desktop, a refused address that keeps the typed values, and closing a changed form with both answers to the question.
- **FR-032**: Existing tests that use the layout buttons or the single picture field MUST be changed to the new behaviour. None may be dropped without a replacement for what it protected.
- **FR-033**: Every new or changed end-to-end test MUST be sabotaged locally to prove it fails for the intended reason, and each sabotage MUST be logged in this spec's verification notes.
- **FR-034**: A project picture MUST NOT be loaded before the visitor opens that project. Opening a project MUST load the first picture, and after that only the next one. Each time the visitor goes to another picture, the one after it MUST be loaded once the current one is there or has failed. Other pictures MUST NOT be loaded yet. No Lighthouse category may be lower than the result of spec 005.
- **FR-035**: When the spec is done, issue #51, `docs/backlog.md` and `README.md` MUST be up to date.

### Release Order

The order is fixed. Each step starts only when the one before it has succeeded.

1. **Test database**: the maintainer does the database change on the test database, before the new code is pushed to `Development`. The pipeline on `Development` needs it.
2. **Pipeline**: the full pipeline on `Development` passes against the changed test database.
3. **Pause**: from here until step 7 the maintainer changes no projects in the live admin panel, because the old version does not know the picture list.
4. **Copy**: the maintainer saves a copy of the live projects.
5. **Live database**: the maintainer does the same database change by hand on the live database and runs the check from FR-028. The live site still runs the old version and keeps working.
6. **Release**: `Development` is merged into `master`, which puts the new version live.
7. **Check**: the maintainer opens every project on the live site and saves one in the admin panel. After that the admin panel can be used normally.

**When something goes wrong**: before step 6 nothing changes for visitors, so the release waits. After step 6 the maintainer goes back to the old version; the database stays as it is (FR-026 and FR-027).

### Key Entities

- **Project**: an existing entity, extended with one layout and a picture list. Its other details do not change.
- **Project picture**: belongs to one project. Has an address, a place in the list and an optional description. The first one is the cover.
- **Theme**: an existing entity, extended with the look of the carousel controls.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the project windows open in the layout chosen by the admin, with 0 layout buttons visible.
- **SC-002**: Visitors can reach every picture of a project with only the mouse and with only the keyboard, with one action per picture.
- **SC-003**: While going through pictures of different shapes, the controls, the text and the window move 0 pixels, and every picture is completely visible.
- **SC-004**: Every visitor can stop any GIF with one action. With less motion, 0 GIFs move before the visitor chooses play.
- **SC-005**: The admin can give a project a layout and three pictures in the right order, and save it, in less than 2 minutes.
- **SC-006**: 0 wrong addresses are saved, and 0 typed values are lost after a refused save or one wrong key press.
- **SC-007**: After the release, 100% of the existing projects show the picture they had before, and the live site was available during every step.
- **SC-008**: Loading the desktop loads 0 project pictures apart from the desktop icons. Opening a project loads at most 2 of its pictures.
- **SC-009**: All Lighthouse scores are equal to or higher than the result of spec 005.

## Assumptions

- "Shown as now" for one picture means without controls and in the same place. Landscape and block cut pictures off today; the rule that pictures are never cropped goes first, so there can be empty space next to a picture that does not have the shape of its layout.
- That rule is about the project window. The small previews in the admin panel may still be cut to a fixed shape, as today.
- The size of a project window stays the same for every layout.
- Moving pictures at an address that does not end in `.gif` are not recognized: they play without a button, also with less motion. The admin uses the `.gif` address of a moving picture to prevent this.
- The play/stop button is for the project window only. In the admin panel, previews of GIFs may move.
- The list has no fixed maximum.
- Descriptions are plain text and are only used for screen readers; visitors do not see them as captions.
- The allowed places stay the ones of today. Adding one is a change in the code, not in the admin panel.
- The old picture field stays in the database. Removing or renaming it is part of #42.
- The site has one maintainer, who is also the only admin, so the short pause in step 3 is acceptable.
- The desktop front end is not designed or tested for mobile (constitution 1.3.0). The mobile layout is for pictures of phone screens, not for phones.
- Test layers, sabotage, Lighthouse and the migration file are named because the constitution asks for them.

## Out of Scope

- Uploading files from the admin panel; pictures stay addresses.
- Reordering pictures by dragging them.
- Videos, zoom, full screen, and captions that visitors can see.
- A different layout per picture.
- Editing the desktop icon.
- v1/v2 windows of a project (#15) and mobile devices (#30).
- Renaming the old database fields (#42), unless the plan shows it is needed.
- New themes, and resizing or maximizing windows (#11, #32).
