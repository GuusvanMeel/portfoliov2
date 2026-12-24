# Feature Specification: Project Versions

**Branch**: none; built directly on `Development` (constitution 1.4.0)

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Project versions: show different versions of the same project in one window. Today a project has one description, one set of pictures and one layout. Some of my projects were rebuilt or improved, and I want to show both, for example v1 and v2. A visitor should be able to choose a version inside the project window, and I want to manage the versions in the admin panel." The full list of wishes is worked out in the requirements below.

**Issues**: the last open item of #15 ("add multiple version windows, for v1/v2 of projects"). The issue is only changed or closed with the maintainer's approval.

## Clarifications

### Session 2026-12-24

- Q: What should happen when a project has so many or such long version names that they do not fit in one row? → A: The names stay complete and the row stays one line high. Small arrows at the end of the row bring the other versions into view.
- Q: Where does the space for the version row come from, now that the Block layout already fills the window? → A: The content of a project window never scrolls. The window may become a bit bigger, or its parts may be arranged differently. The layout of the project window will change in the future anyway.
- Q: May a project be saved while one of its versions has no description and no pictures? → A: Yes, but the form asks first.
- Q: How do edits made in the old version of the site, after going back to it, get into the versions? → A: By running the same database change again. It puts the edits into the newest version and leaves the older versions alone. (Made simpler during planning: the newest version stays in the old fields, so such an edit is in the newest version at once and nothing has to be run. See research R1.)
- Q: What do the left and right arrow keys do on the version buttons? → A: They only move to the next or previous button. Enter or Space chooses the version.
- Q: Does the admin panel have to work with only the keyboard? → A: No. Only the maintainer uses it, so it gets no keyboard requirements and no keyboard tests.

## Terms

- **Version**: one state of a project, such as "v1" or "2024 redesign", with its own name and content.
- **Content of a version**: its description, tags, time spent, layout, picture list and source link.
- **Shared fields**: what a project has only once: its title, desktop icon and visibility.
- **Newest version**: the first version in the list. The admin decides the order; dates play no part.
- **Version row**: the row of buttons at the top of a project window, one per version.
- **Row arrows**: the two small buttons that bring other versions into view when the row is too narrow. They do not choose a version.
- **Empty version**: a version without a description and without pictures, in a project with two or more versions.
- **Chosen version**: the version a project window shows at this moment.
- **Old version of the site**: the site that is live now, with specs 006 and 007. "Version" alone always means a version of a project.
- **Old fields**: the places in the database where the old version of the site reads and writes the content of a project. They keep the content of the newest version.
- **Database change**: the step, done by hand by the maintainer, that prepares a database for this spec.
- Layout, picture list, cover, carousel, picture area, GIF and less motion mean the same as in [spec 006](../006-project-pictures/spec.md#terms).

## Current Situation

- A project has one description, one list of tags, one time spent, one layout, one picture list and one source link.
- A project window always has the same size and just fits on a screen of 720 px high. When its content does not fit, the whole content area scrolls, next to the scrollbar that a long description has of its own.
- The project title is inside the content, at a place that depends on the layout. The three layouts have no common part above it.
- The project form in the admin panel is one long form. It keeps everything that was typed after a failed save and asks before it closes with unsaved changes.
- `docs/style-core.md` lists every part a style must provide. The five styles have no control for choosing one of several views yet.
- The live database already has the change of spec 006. The live site reads and writes the content of a project directly on the project.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choose a version of a project (Priority: P1)

A visitor opens a project that was rebuilt, sees the newest version, and switches to an older one in the same window to see what changed.

**Why this priority**: It is the reason for this spec and what visitors will notice.

**Independent Test**: Open the test project with several versions, choose each version with the mouse and with only the keyboard, and compare the window with the content of that version.

**Acceptance Scenarios**:

1. **Given** a project with three versions, **When** a visitor opens it, **Then** the window has a version row with three names, the newest on the left, and the newest is chosen, clearly marked and shown.
2. **Given** that window, **When** the visitor chooses another version, **Then** the same window shows the description, tags, time spent, layout, pictures and source link of that version, no second window opens, and the title bar stays the same.
3. **Given** a project with one version, **When** a visitor opens it, **Then** there is no version row, and the window shows the same content as today.
4. **Given** versions with different layouts, one of them without pictures, **When** the visitor goes through them, **Then** the window and every version button stay exactly in place.
5. **Given** the third picture of a version and a description that was scrolled down, **When** the visitor chooses another version, **Then** it starts at its first picture and at the top of its description. **When** they go back to the first version, **Then** that one also starts at its first picture and at the top.
6. **Given** a chosen older version, **When** the visitor minimizes and restores the window, moves it or changes the style, **Then** that version is still chosen. **When** they close the window and open the project again, **Then** the newest version is chosen.
7. **Given** a visitor who only uses the keyboard, **When** they reach the version row with Tab, **Then** they can go to every version with the arrow keys and choose it with Enter or Space, and the focus stays on that button.
8. **Given** a visitor with a screen reader, **When** they reach the version row, **Then** they hear that these are the versions of this project, the name of each version and which one is chosen.
9. **Given** a project that has just been opened, **When** no other version is chosen, **Then** no picture of another version is loaded.
10. **Given** two open project windows with versions, **When** the visitor chooses a version in one, **Then** the other keeps its own.

---

### User Story 2 - Manage the versions of a project (Priority: P1)

The admin opens a project, adds a new version, often as a copy of an existing one, changes it, puts the versions in the right order and saves everything at once.

**Why this priority**: Without it no project can get a second version.

**Independent Test**: Give a project with one version two more, one empty and one as a copy. Rename, reorder and remove versions, save, reload, and compare the form, the admin list and the project window.

**Acceptance Scenarios**:

1. **Given** the project form, **When** the admin opens it, **Then** it shows the shared fields and a list of versions with the newest on top, the newest is open for editing, and it is clear which version is open and that the top one is what visitors see first.
2. **Given** a project with one version, **When** the admin adds an empty version, **Then** it is on top of the list, open for editing, with empty fields and the layout landscape.
3. **Given** a version with unsaved changes, **When** the admin adds a copy of it, **Then** the copy is on top with the same content, including those changes, and without a name. Changing one of the two does not change the other.
4. **Given** several versions, **When** the admin moves one up or down, saves and reloads, **Then** the form and the version row have the new order, and the project opens with the version that is now on top.
5. **Given** several versions, **When** the admin chooses to remove one, **Then** the form asks for confirmation. After no, nothing has changed. After yes, the version is gone from the form, and after saving also from the site.
6. **Given** one version, **When** the admin looks at the form, **Then** that version cannot be removed.
7. **Given** text typed in one version, **When** the admin opens another version and comes back, **Then** everything typed is still there.
8. **Given** a project with three versions, **When** the admin looks at the admin list or grid, **Then** it says that there are three versions and shows the cover of the newest. **Given** a project with one version, **Then** no number is shown.

---

### User Story 3 - Existing projects survive the change (Priority: P1)

The maintainer prepares the live database, releases the new version of the site, and can go back when something is wrong. Visitors notice nothing until the release, and no project loses anything.

**Why this priority**: The live database is changed by hand. A mistake could empty the portfolio.

**Independent Test**: Do the database change on a database with projects made by the old version of the site, check that the old version still works on it, then start the new one and compare every project.

**Acceptance Scenarios**:

1. **Given** the live site in its old version, **When** the database change is done, **Then** visitors and the admin can use the old version as before.
2. **Given** the changed database, **When** the new version of the site is released, **Then** every project has one version with exactly the content it had, without a name, and its window shows the same content as before.
3. **Given** a database that was already changed, **When** the maintainer runs the same change again, **Then** no project changes at all, also not when it has several versions.
4. **Given** a project with three versions saved in the new version of the site, **When** the maintainer goes back to the old version, **Then** the old version works without undoing the database change and shows the newest version of that project.
5. **Given** the old version of the site is live again, **When** the admin adds, changes or deletes a project there, **Then** that works. **When** the new version is released again, **Then** an added project has one version, an edit is in the newest version of its project, and older versions and all version names are unchanged, without any extra step.

---

### User Story 4 - Mistakes are shown where they are (Priority: P1)

The admin makes a mistake in a version that is not open at that moment. The form takes them to it, and nothing is lost.

**Why this priority**: With several versions, only one is visible at a time. A message in a hidden version would look like a save button that does nothing.

**Independent Test**: Make a mistake in one version, open another one, and save.

**Acceptance Scenarios**:

1. **Given** a wrong picture address in a version that is not open, **When** the admin saves, **Then** nothing is saved, the form opens that version, shows the message at that picture and puts the focus in its address field.
2. **Given** two or more versions of which one has no name, or two have the same name, **When** the admin saves, **Then** nothing is saved and the message is at the name field of the version concerned.
3. **Given** mistakes in several versions, **When** the admin saves, **Then** the form opens the topmost one with a mistake, and the list marks every version that has one.
4. **Given** a failed save for another reason, such as a lost connection, **When** the message appears, **Then** nothing is saved halfway, and all versions still contain everything that was typed.
5. **Given** a form in which only a version was added, removed, moved, renamed or changed, **When** the admin presses Escape or the close button, **Then** the form asks whether to discard the changes.
6. **Given** an empty version and no mistakes, **When** the admin saves, **Then** the form asks whether to save it like this and names the empty version. After yes, the project is saved. After no, nothing is saved, that version is open, and everything typed is still there.
7. **Given** someone who is not an admin, **When** they try to change versions without using the form, **Then** the server refuses it and nothing changes.

---

### User Story 5 - Version buttons that belong to the system (Priority: P2)

A visitor who knows the original systems recognises the version row as a control of that system.

**Why this priority**: The OS illusion is the product, but choosing a version already has value before every detail is right.

**Independent Test**: Open the project with several versions in each of the five styles and compare the version row with pictures of the original control.

**Acceptance Scenarios**:

1. **Given** any style, **When** the visitor looks at the version row, **Then** it looks like the control that this system used for choosing one of several views.
2. **Given** any style, **When** the visitor looks at the chosen version, points at another one, or reaches one with the keyboard, **Then** each of these states can be told apart, and not by colour alone for the chosen one.
3. **Given** a style that does not provide the version row, **When** the checks run, **Then** they fail and name the missing part.

---

### User Story 6 - Many or long names (Priority: P2)

A project has more versions than fit next to each other. The visitor can still reach every one.

**Why this priority**: Most projects will have two or three versions with short names. This is a safety net.

**Independent Test**: Open a project with ten versions with names of the maximum length and choose the first and the last, with the mouse and with only the keyboard.

**Acceptance Scenarios**:

1. **Given** names that do not fit in the row, **When** the visitor opens the project, **Then** the row is one line high, the names are complete, and row arrows are shown.
2. **Given** that row, **When** the visitor uses a row arrow, **Then** other versions come into view, and the chosen version stays the same. At the end of the row, the arrow in that direction is not available.
3. **Given** a visitor who only uses the keyboard, **When** they move to a version that is out of view, **Then** it comes into view completely.
4. **Given** names that all fit, **When** the visitor opens the project, **Then** there are no row arrows.

### Edge Cases

**Visitor**

- **Choosing the version that is already chosen**: nothing happens. The current picture and the place in the description stay.
- **Fast switching**: the window always shows the content of the version that is marked as chosen, also when a picture of an earlier choice arrives later.
- **GIF in a version that is left**: it stops. When the visitor comes back, it starts as it did the first time.
- **Broken picture in one version**: the message of spec 006 is shown there. The other versions stay reachable.
- **Version with empty fields**, such as no source link: shown as a project with that empty field is shown today.
- **Long description or many tags**: the description scrolls inside its own box. Everything else stays in view.
- **Style changes while the row is scrolled**: the letters can have another width, so the chosen version is brought into view again.
- **Project changed in the admin panel while a window is open**: the open window keeps what it had. The next page load shows the change.

**Admin**

- **Adding a second version to a project whose only version has no name**: both need a name before the project can be saved.
- **Removing versions until one is left**: its name stays and may be emptied. Visitors do not see it.
- **Names that differ only in capitals or in spaces at the start or end**: they count as the same name.
- **A name with only spaces**: counts as empty.
- **Removing the version that is open**: the version below it opens, or the one above it when it was the last in the list.
- **Newest version without pictures**: the admin list shows the neutral symbol, also when an older version has pictures.
- **Adding or moving a version and undoing it by hand**: when everything is the same as when the form opened, closing does not ask anything.
- **Only opening another version**: does not count as a change.
- **Deleting a project**: deletes all its versions.

- **Several empty versions**: one question that names them all. After no, the topmost one opens.
- **A mistake and an empty version at the same time**: the mistake is shown first. The question only comes when there is nothing left to refuse.
- **Empty version in a hidden project**: the question is asked too, because the project can be made visible later without opening the form.

**Release**

- **Admin form open during the release**: saving may fail once with the general message. After reloading it works.
- **Project created by the old version of the site after the database change**: it has one version without a name, with its own content.

## Requirements *(mandatory)*

### Functional Requirements

**Versions**

- **FR-001**: Every project MUST have one or more versions in a fixed order, newest first. The title, desktop icon and visibility MUST belong to the project, and there MUST be one desktop icon per project.
- **FR-002**: Each version MUST have its own name, description, tags, time spent, layout, picture list and source link. Everything spec 006 says about the layout and pictures of a project MUST hold for each version.

**Version row in the project window**

- **FR-003**: A project window with two or more versions MUST have a version row with one button per version, with the full version name on it, newest on the left. The newest MUST be chosen when the window opens. With one version there MUST NOT be a version row or an empty space for it.
- **FR-004**: Choosing a version MUST replace the content in the same window by the content of that version. The window MUST NOT move or change size when a version is chosen, no other window may open, and the title in the title bar and on the bar MUST stay the same.
- **FR-005**: The version row MUST be at the top of the window content, above everything that depends on the layout. It MUST have the same place and size for every layout, also without pictures.
- **FR-005a**: The content of a project window MUST NOT scroll as a whole, in any layout, any style, and with or without a version row. The title, version row, picture, picture controls, tags, time spent and source link MUST all be in view. Only the description MAY scroll, inside its own box. This MUST hold for a description of any length, for up to 12 tags of at most 15 characters, and for a project title of at most 40 characters. The box of a description that scrolls MUST be reachable with Tab, so it can be scrolled with only the keyboard in every browser. To make this fit, project windows MAY become a bit bigger and their parts MAY be arranged differently. All project windows MUST have the same size, and MUST fit between the free spaces at the top and bottom of a screen of 1280 × 720.
- **FR-006**: When the visitor chooses another version, it MUST start at its first picture and at the top of its description, also when it was shown before.
- **FR-007**: Each project window MUST keep its own chosen version until it is closed, also when it is minimized, moved, or the style changes. A project that is opened again MUST start with its newest version.
- **FR-008**: The version row MUST be one line high. When the names do not fit, there MUST be row arrows. Using one MUST bring other versions into view without choosing one, and it MUST be unavailable when there is nothing more in its direction. The chosen version MUST be in view when the window opens, after it is chosen, and after a change of style.
- **FR-009**: The version row MUST work with the mouse, touch and only the keyboard. Tab MUST reach the row at the chosen version and leave it with the next Tab. The left and right arrow keys MUST move to the previous and next version, and Enter or Space MUST choose it. A version that gets the focus MUST come into view. The focus MUST stay on the button after choosing. These keys MUST NOT change the picture or other windows. The row arrows are for the mouse and touch and MUST NOT be extra stops for Tab, because the arrow keys already reach every version.
- **FR-010**: Using the version row MUST NOT drag the window. Dragging by the title bar MUST keep working.
- **FR-011**: For screen readers the version row MUST have a name that includes the project title, each button MUST have the version name, and it MUST be clear which one is chosen, also right after choosing.
- **FR-012**: A picture of a version MUST NOT be loaded before that version is chosen. Moving the focus along the row MUST NOT load anything. Within the chosen version the loading rules of FR-034 of spec 006 MUST hold. The texts of a version MUST be shown at once when it is chosen.

**Styles**

- **FR-013**: The look of the version row and the row arrows MUST be part of every style: Windows 98, Windows XP, Windows 7, Mac OS 8 and Mac OS X. It MUST be based on a control that the original system had for choosing one of several views. The normal, chosen, hover and focus states MUST differ, and the chosen one MUST NOT be marked by colour alone.
- **FR-014**: The new parts MUST be in the contract of a style and in `docs/style-core.md`, with their purpose and states, so a style that misses one is reported before the site can be built. The reference sheet of each style MUST name the original control, its source, and what differs on purpose.
- **FR-015**: The names and symbols in the version row MUST have a contrast of at least 4.5:1 with their background, in every style and state in which they can be used.

**Project form**

- **FR-016**: The form MUST have the shared fields title and visibility once, and a list of all versions, newest on top. One version at a time MUST be open for editing, at first the newest. The list MUST show which version is open and that the top one is the newest and the one visitors see first. A version without a name MUST still be recognisable in the list.
- **FR-017**: The admin MUST be able to add an empty version and a copy of any version in the list. A new version MUST be placed on top and opened, with an empty name. An empty version MUST start with the layout landscape. A copy MUST have the content as it is in the form at that moment, and the two MUST be independent after that.
- **FR-018**: Each version MUST have a move up, a move down and a remove button. The first MUST NOT be able to move up and the last MUST NOT be able to move down. Removing MUST ask for confirmation and name the version. The only version MUST NOT be removable.
- **FR-019**: Every button of a version MUST say which version it belongs to. Moving a version MUST NOT change which version is open. After removing the open version, the version that takes its place in the list MUST be opened, or the one above it when the removed one was the last. The admin panel has no keyboard requirements (constitution 1.4.0).
- **FR-020**: A version name MUST be at most 30 characters, without counting spaces at the start and end, which are removed when saving. With two or more versions, every version MUST have a name, and names MUST differ in more than capitals. With one version the name MAY be empty.
- **FR-021**: One save button MUST save the shared fields and all versions. Adding, changing, moving and removing versions MUST only take effect with that button. A save MUST store the whole project or nothing.
- **FR-022**: Opening another version, a refused save and a failed save MUST NOT lose anything the admin typed or did in any version.
- **FR-023**: When a save is refused, every mistake MUST have its message at its own field, the list MUST mark every version with a mistake, and the form MUST open the topmost version with a mistake and put the focus in its first wrong field. A mistake in a shared field goes first. A mark and a message MUST disappear when the admin corrects the field or saves again.
- **FR-023a**: Saving a project with one or more empty versions MUST ask for confirmation once, with the names of those versions and the warning that visitors of a visible project see them. Without confirmation nothing MUST be saved, and the form MUST open the topmost empty version. A project with one version MUST be saved without this question, as today.
- **FR-024**: The question about unsaved changes MUST also appear when only the versions, their order or their content differ from when the form was opened.
- **FR-025**: The admin list and grid MUST show the number of versions of a project with two or more. The picture, description, tags and source link there MUST be those of the newest version.
- **FR-026**: The server MUST check the admin and every rule for versions, layouts and picture addresses itself for each save, and MUST NOT trust the form.

**Data and release**

- **FR-027**: The database change MUST give every existing project one version without a name and with exactly the content it has now.
- **FR-028**: The database change MUST only add to the database. It MUST NOT change any existing value. Everything the old version of the site uses MUST stay and keep working. Running it again MUST change nothing.
- **FR-029**: The content of the newest version MUST be stored in the old fields and nowhere else, so nothing is stored twice. Going back to the old version of the site MUST work without a database change and show the newest version. Whatever is added, edited or deleted there MUST be right in the new version of the site without an extra step, and MUST NOT change older versions or version names.
- **FR-030**: Versions of a hidden project MUST NOT reach visitors: not in the page, not with a request to the server and not with a request to the database itself.
- **FR-031**: The database change MUST be stored in the repository as a migration file, with a check that shows that no existing content changed and that every project has exactly one version without a name right after the change. `supabase/README.md` and the pull request MUST describe the steps of "Release Order" below.
- **FR-032**: Nobody except the maintainer may change the live database. All work and all tests of this spec MUST use the test database.
- **FR-033**: The test database MUST get the same change. Its fixed set of projects MUST have at least one visible project with three or more versions that differ in layout, pictures and text, of which one has no pictures, and a hidden project with two or more versions. The existing projects with one version MUST stay.

**Quality**

- **FR-034**: Component tests MUST cover: the version row with one, two and many versions; choosing with mouse and keyboard; the start of a newly chosen version; the chosen version per window, after minimizing, a change of style and opening again; loading no pictures of other versions; the row arrows; the names for screen readers; adding, copying, renaming, moving and removing versions in the form; every message; opening the version with a mistake; the question about empty versions; and unsaved changes in versions. Tests of the server logic MUST cover the refusal of non-admins and of every broken rule, a save that is complete or not done at all, the newest version in the old fields, and the conversion to and from the database.
- **FR-035**: End-to-end tests for visitors MUST cover: choosing each version with the mouse and with only the keyboard; content that belongs to the chosen version; no scrolling of the content as a whole, in every layout and style; the place of the window and the version row in every layout; the start at the first picture; keeping and resetting the choice; no pictures of other versions before they are chosen; a project with one version; many and long names; the version row in all five styles, with its contrast; and hidden projects.
- **FR-036**: End-to-end tests for the admin MUST cover: adding an empty version and a copy; renaming, moving and removing; saving, reloading and seeing the result on the desktop; the confirmation with both answers; a mistake in a version that is not open; saving an empty version with both answers; a failed save that keeps everything; unsaved changes; and the number and cover in the admin list.
- **FR-037**: Every new or changed end-to-end test MUST be sabotaged locally to prove that it fails for the intended reason, and each sabotage MUST be logged in this spec's verification notes. No existing test may be dropped without a replacement for what it protected.
- **FR-038**: No Lighthouse score may be lower than the last recorded result, see SC-008.
- **FR-039**: All visible texts, including those for screen readers, MUST be in the central text file.
- **FR-040**: When the spec is done, `docs/style-core.md`, `docs/backlog.md` and `README.md` MUST be up to date. GitHub issues MUST NOT be changed or closed without the maintainer's approval. The pull request MUST therefore not contain words that close #15 by themselves.

### Release Order

The order is fixed. Each step starts only when the one before it has succeeded.

1. **Test database**: the maintainer does the database change on the test database, before the new code is pushed to `Development`. The pipeline on `Development` needs it.
2. **Pipeline**: the full pipeline on `Development` passes against the changed test database.
3. **Pause**: from here until step 7 the maintainer changes no projects in the live admin panel, so the copy of step 4 stays complete.
4. **Copy**: the maintainer saves a copy of the live projects outside the repository.
5. **Live database**: the maintainer does the same database change on the live database and runs the check from FR-031. The content is the same as before, and no project is listed. The live site still runs the old version and keeps working.
6. **Release**: the maintainer confirms that "Allow new users to sign up" is off in the live Supabase project, because any signed-in user can read hidden projects in the database. Then `Development` is merged into `master`, which puts the new version of the site live.
7. **Check**: the maintainer opens every project on the live site and saves one in the admin panel. After that the admin panel can be used normally.

**When something goes wrong**: before step 6 nothing changes for visitors, so the release waits. After step 6 the maintainer goes back to the old version of the site; the database stays as it is (FR-028 and FR-029). Projects that are changed in the old version need no repair.

### Key Entities

- **Project**: an existing entity. Keeps its title, desktop icon and visibility, and has one or more versions in a fixed order.
- **Version**: belongs to one project and has no meaning without it. Has a name, a place in the order, a description, tags, time spent, a layout, a picture list and a source link.
- **Project picture**: an existing entity from spec 006. It now belongs to a version instead of a project.
- **Project window**: an existing entity, extended with the chosen version.
- **Style**: an existing entity, extended with the look of the version row.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Visitors can reach every version of a project with only the mouse and with only the keyboard, and see its content in the window that is already open. A version that is in view takes one action with the mouse.
- **SC-002**: While going through versions with different layouts, with and without pictures, the window and the version row move 0 pixels, and so do the buttons when all names fit in the row. The content of the window as a whole never has a scrollbar, in all three layouts and all five styles.
- **SC-003**: Opening a project loads 0 pictures of versions that were not chosen.
- **SC-004**: With ten versions with names of 30 characters, 100% of the versions can be reached and read completely, and nothing sticks out of the window, in all five styles.
- **SC-005**: The admin can add a version as a copy, change its name, text and one picture, and save the project in less than 2 minutes.
- **SC-006**: 0 typed values are lost after going to another version, a refused save or a failed save, and 0 projects are saved halfway.
- **SC-007**: After the release, 100% of the existing projects show exactly the content they showed before, and the live site was available during every step.
- **SC-008**: No Lighthouse score is lower than in the last pipeline run on `Development` before this spec (run 51591018255, 2026-12-24). Performance / accessibility / best practices / SEO: `/` 98 / 100 / 100 / 100, `/login` 100 / 100 / 100 / 66, `/admin` 100 / 96 / 100 / 69.
- **SC-009**: 100% of the parts of the version row are in the style core, and all its texts reach a contrast of 4.5:1 in every style.

## Assumptions

- All five original systems had tabs for choosing one of several views, so tabs are the expected control. The plan may choose another original control for a style when it can show a better source.
- In the original systems the arrow keys chose at once. This site differs on purpose, so going along the row loads no pictures of versions that are only passed.
- The project window cannot become higher without losing its fit on a screen of 720 px high. Measured during planning: the window can keep its size when the tags, time spent and source link of the block layout move next to the picture (research R4). Because all project windows change together, projects with one version may look slightly different too. A larger redesign of the project window is separate work.
- 12 tags of 15 characters and a title of 40 characters are more than a project has in practice. The numbers make the rule about scrolling testable. They are not limits in the form.
- The version of an existing project gets no name, because the site cannot know the right one. The admin fills it in when they add a second version.
- 30 characters is enough for names such as "2024 redesign". There is no maximum number of versions.
- Which fields of a version are required stays as it is for a project today: apart from the name, only picture addresses are checked. An empty version is a question in the form, not a rule of the server.
- The texts of all versions of visible projects may be sent together with the desktop, as the text of a project is today. Pictures may not.
- Versions get the same access rules as projects. The database today also lets a signed-in user who is not an admin read and write projects directly; the server of the site refuses them. Making that stricter for projects and versions together is separate work.
- Touch means a touch screen on a computer. The desktop front end is not designed or tested for mobile (constitution 1.4.0).
- The desktop icon cannot be changed in the project form today, and that stays so.
- The old fields stay in use for the newest version. Renaming them is part of #42.
- The site has one maintainer, who is also the only admin, so the pause in the release order is acceptable, and two admins changing the same project at the same moment is not covered.
- SonarQube was removed from the pipeline on 2026-12-24, so this spec has no requirement for it.
- Test layers, sabotage, Lighthouse, the migration file and the style core are named because the constitution and the maintainer ask for them.

## Dependencies

- The database change of spec 006 is done on the test and the live database (confirmed for the live database in the pull request of specs 006 and 007).
- The carousel, GIF and picture rules of spec 006, and the style contract of spec 007.

## Out of Scope

- Two versions next to each other, or a comparison of versions.
- Hiding a single version, or a separate title, icon or visibility per version.
- Links that open a certain version.
- A live demo link.
- Dragging versions in the admin panel to reorder them.
- Dates of versions, and ordering by date.
- Using the admin panel with only the keyboard. The form still points at a wrong field by putting the cursor in it.
- A redesign of the project window beyond what is needed for the version row.
- Resizing or maximizing windows (#11, #32), mobile devices (#30) and new styles.
