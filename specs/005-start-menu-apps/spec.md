# Feature Specification: Apps in the Start Menu

**Branch**: none; built directly on `Development` (constitution 1.3.0)

**Created**: 2026-12-24

**Status**: Implemented

**Input**: User description: "Remove the development leftovers from the desktop: the current theme text at the top left, the theme switcher, about.exe and contact.exe. Move them to the menu inside GuusOS, with fitting icons for every style. The whole debug style can go; it is no longer needed. Make sure the theme switcher is open on startup, so people see it immediately." Added during clarification: "Add a small function that keeps the database active, that calls the DB once every day or so."

**Issues**: resolves #41 (F-1, missing icons), #49 (F-9, start menu items without actions) and #50 (F-10, always-visible theme switcher)

## Clarifications

### Session 2026-12-24

- Q: The contact window opens on startup today. What is open besides the theme switcher? → A: Both windows are open. The theme switcher is in front and active, with the contact window next to it.
- Q: What should the "Projects" menu item do, which does nothing today? → A: Remove it. Projects are opened with their icons on the desktop.
- Q: Where should the icons for the GuusOS menu and taskbar come from? → A: Use the original icons of each operating system, taken from online archives, with credit for the source. They do not have to be free to use.
- Q: When a visitor opens About me while the theme switcher is still in its starting place, may it cover the theme switcher? → A: No. About me gets its own starting place on the right side of the page. The theme switcher starts near the top, left of the centre but not at the edge.
- Q: After someone opens an app from the GuusOS menu using only the keyboard, where should their keyboard position go? → A: Back to the GuusOS button, also after closing the menu with Escape.
- Q: Which databases should the daily call keep active: only the live one, or also the separate test database? → A: Both the live and the test database.
- Q: Which service should run the daily database call: Vercel, where the site is hosted, or GitHub Actions, where the tests run? → A: GitHub Actions, on a schedule (cron). Its schedule stops after 60 days without repository activity; the maintainer then turns it on again.

## Terms

- **GuusOS menu**: the menu that opens with the GuusOS button at the left of the taskbar.
- **App**: Theme switcher, About me or Contact. A project is not an app in this spec.
- **App icon**: the picture that belongs to an app in one theme: an original icon of the operating system that theme imitates.
- **Remaining themes**: Win98, WinXP and classicMac.
- **Daily call**: a few small reads from the live and the test database, once a day, that keep both active.

## Current Situation

- The top left of the desktop always shows "Current theme: …" with a button for every theme, although there is also a theme switcher window.
- The desktop shows `Themeswitcher.exe`, `about.exe` and `contact.exe` before the project icons. Their icons are plain characters that are the same in every theme.
- The GuusOS menu has "About me", "Projects" and "Theme switcher", which do nothing, and "Admin login", which works.
- classicMac has no picture for the GuusOS button or for "Admin login", so it shows broken images.
- On startup only the contact window is open.
- Nothing calls the databases on a schedule. The database host pauses a free database after about a week without activity.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open every app from the GuusOS menu (Priority: P1)

A visitor opens the GuusOS menu and starts the theme switcher, About me or Contact from there. The desktop itself only shows the projects.

**Why this priority**: This is the core of the request. The menu must work before the desktop icons can go, or visitors lose access to the apps.

**Independent Test**: Open the menu, choose each app, and check that its window opens and that the desktop only holds project icons.

**Acceptance Scenarios**:

1. **Given** the desktop, **When** the visitor opens the GuusOS menu, **Then** it lists Theme switcher, About me, Contact and Admin login, in that order, and no "Projects".
2. **Given** an app that is not open, **When** the visitor chooses it in the menu, **Then** the menu closes and the app opens in front as the active window.
3. **Given** an app that is open behind another window or minimized, **When** the visitor chooses it in the menu, **Then** that same window comes to the front in its own place, and no second window opens.
4. **Given** the desktop in any theme, **When** the visitor looks at it, **Then** the only icons are those of the visible projects, and there is no theme text or theme button outside the theme switcher window, apart from the theme name in the taskbar.
5. **Given** a visitor who only uses the keyboard, **When** they open the menu and choose an app, **Then** the app opens just as it does with the mouse, and the keyboard focus is back on the GuusOS button.
6. **Given** the two startup windows in their starting places and a browser window of 1280 × 720 or larger, **When** the visitor opens About me, **Then** it appears on the right side of the page and covers neither of them.

---

### User Story 2 - See the theme switcher on startup (Priority: P1)

A first-time visitor sees at once that the look of the site can be changed, because the theme switcher is open in front.

**Why this priority**: Changing the style is what makes this portfolio special. With the buttons at the top left gone, visitors would otherwise not find it.

**Independent Test**: Load the page and check which windows are open, which one is active, and that a theme can be chosen right away.

**Acceptance Scenarios**:

1. **Given** a visitor, **When** the page loads, **Then** the theme switcher and the contact window are both open, the theme switcher is in front and active, and the two do not overlap in a browser window of 1280 × 720 or larger.
2. **Given** the page has just loaded, **When** the visitor chooses another theme in the theme switcher, **Then** the whole desktop changes and the window shows the name of the new theme.
3. **Given** a visitor who chose a theme earlier, **When** they return, **Then** the desktop has that theme and the theme switcher is open again.
4. **Given** the visitor closed the theme switcher, **When** they choose it in the GuusOS menu, **Then** it opens again.

---

### User Story 3 - Icons that match every style (Priority: P2)

The menu looks like it belongs to the chosen operating system: every item has a picture in the style of that theme.

**Why this priority**: It completes the illusion, but the menu already works without it.

**Independent Test**: Open the menu and the app windows in each remaining theme and compare the pictures.

**Acceptance Scenarios**:

1. **Given** any remaining theme, **When** the visitor opens the GuusOS menu, **Then** every item has its own picture in the style of that theme, and none is broken or missing.
2. **Given** an open app, **When** the visitor looks at the taskbar, **Then** its entry shows the same picture as the menu.
3. **Given** an open menu or window, **When** the theme changes, **Then** the pictures change with it.
4. **Given** the classicMac theme, **When** the visitor looks at the taskbar and the menu, **Then** the GuusOS button and "Admin login" have a picture as well.

---

### User Story 4 - No more debug style (Priority: P2)

Visitors only see finished styles. The debug style is gone everywhere.

**Why this priority**: It was a development aid that looks unfinished to visitors. It can go independently of the other stories.

**Independent Test**: Check the theme switcher and load the page with a saved debug theme.

**Acceptance Scenarios**:

1. **Given** the theme switcher, **When** the visitor looks at the choices, **Then** there are exactly three: Win98, WinXP and classicMac.
2. **Given** a visitor who saved the debug theme earlier, in either place where themes were ever saved, **When** they return, **Then** they get WinXP without an error or a flash of another style, and can choose and save another theme.

---

### User Story 5 - Databases that stay active (Priority: P3)

The maintainer does not have to wake a paused database. Both databases are called every day, also when nobody visits the site or pushes code for a while.

**Why this priority**: It prevents a desktop without projects and failing tests, but it is independent of the desktop changes and invisible to visitors.

**Independent Test**: Start the daily call by hand and check that it reports a successful read from both databases, and that it reports a failure when one of them cannot be reached.

**Acceptance Scenarios**:

1. **Given** a day without visitors or code changes, **When** the scheduled time passes, **Then** both databases have been read, without anyone starting it.
2. **Given** the maintainer, **When** they start the daily call by hand, **Then** it does the same as the scheduled one.
3. **Given** one database that cannot be reached, **When** the daily call runs, **Then** the other database is still called, and the run is shown as failed with the name of the database that failed.

### Edge Cases

- **Small browser window**: when both startup windows do not fit next to each other they may overlap. The theme switcher stays in front, and both follow the window limits of spec 004.
- **No projects**: the desktop is empty apart from the windows and the taskbar. Nothing breaks.
- **Menu open while a window is clicked**: the menu closes, as it does today. The keyboard focus stays with what was clicked.
- **Menu item chosen during a slow start**: choosing an app before its window has appeared does not lead to two windows.
- **Every window closed**: all apps can still be opened from the menu.
- **Theme changed**: open windows stay where they are (spec 004), including the two startup windows.
- **No repository activity for 60 days**: GitHub turns the schedule off. The maintainer turns it on again by hand; nothing on the site changes.
- **Database already paused**: the daily call fails visibly. It does not wake the database; the maintainer does that by hand.

## Requirements *(mandatory)*

### Functional Requirements

**GuusOS menu**

- **FR-001**: The menu MUST list Theme switcher, About me, Contact and Admin login, in that order. "Projects" MUST be removed.
- **FR-002**: One click, or Enter or Space, on an app MUST open it and close the menu. No item may be without an action. After an app is chosen, the keyboard focus MUST return to the GuusOS button. Escape MUST close an open menu and return the focus there as well.
- **FR-003**: Choosing an app that is already open MUST bring its existing window to the front, restore it if it was minimized, and MUST NOT open a second one.
- **FR-004**: Admin login MUST keep its current behaviour.

**Desktop**

- **FR-005**: The theme text and theme buttons at the top left MUST be removed. The current theme and the choices MUST only be shown in the theme switcher window; the theme name in the taskbar stays.
- **FR-006**: `Themeswitcher.exe`, `about.exe` and `contact.exe` MUST be removed from the desktop. Project icons MUST stay and keep their behaviour, and MUST start at the top left without a gap.

**Startup**

- **FR-007**: On every page load the theme switcher and the contact window MUST be open. The theme switcher MUST be in front and active, also in the taskbar.
- **FR-008**: Every app MUST have its own starting place. The theme switcher starts near the top, left of the centre but clear of the project icons at the left edge. Contact starts at the right edge, and About me on the right side, just left of Contact. In a browser window of 1280 × 720 or larger, the three MUST NOT overlap each other or cover those project icons. Project windows are larger and may cover them.

**Icons**

- **FR-009**: Every remaining theme MUST define an icon for Theme switcher, About me, Contact, Admin login and the GuusOS button. Icons are part of the theme, so a new theme brings its own without other changes (constitution principle II).
- **FR-010**: The menu, the taskbar entry and any other place that shows an app icon MUST use the icon of the current theme. The plain characters for these three apps MUST be gone.
- **FR-011**: The icons MUST be sharp at the size they are shown and MUST NOT be needlessly large files (at most 30 KB each, including the existing WinXP login icon, which is about 230 KB).
- **FR-012**: The icons MUST be original icons of the operating system the theme imitates: Windows 98, Windows XP or classic Mac OS. An app that did not exist there MUST use the original icon that fits its purpose best. The source of the icons of every theme MUST be credited in the README.
- **FR-013**: Icons next to a text label MUST NOT be read out a second time by screen readers.

**Debug style**

- **FR-014**: The debug theme MUST be removed completely: the choice, its definition, its references and its tests.
- **FR-015**: A saved debug theme MUST fall back to WinXP, whether it was saved in the cookie or in the older browser storage.

**Quality**

- **FR-016**: Component tests MUST cover opening an app that is closed, open and minimized, the startup windows and their order, the starting places, the keyboard focus after the menu closes, and that every theme defines every icon.
- **FR-017**: End-to-end tests MUST cover opening each app from the menu, choosing an app and closing the menu with only the keyboard, bringing an open and a minimized app forward without a second window, the startup windows, the starting places of all three apps at 1280 × 720, a desktop with only project icons, icons that load in every remaining theme, and the fallback for a saved debug theme.
- **FR-018**: Existing tests that use the removed icons, the theme buttons at the top left, the debug theme or a startup with one window MUST be changed to the new behaviour. None may be dropped without a replacement for what it protected.
- **FR-019**: Every new or changed end-to-end test MUST be sabotaged locally to prove it fails, and each sabotage MUST be logged in this spec's verification notes.
- **FR-020**: No Lighthouse category may be lower than before.
- **FR-021**: When the spec is done, issues #41, #49 and #50, `docs/backlog.md` and `README.md` MUST be updated, including the later spec numbers that shift because this spec takes number 005, and the empty, misspelled icon folder `ClassisMac` MUST be gone.

**Daily call**

- **FR-022**: The live and the test database MUST each be called once a day without anyone starting it. The maintainer MUST also be able to start the daily call by hand. It MUST run in GitHub Actions, separately from the CI pipeline, so it never starts, blocks or fails that pipeline.
- **FR-023**: Each daily call MUST really read from each database, at least 5 times, and MUST NOT change any data. One read a day may be too little: the database host says that typically a few requests a day are enough.
- **FR-024**: The two databases MUST be called independently, so a failure of one does not stop the other. When a call fails, the whole run MUST be shown as failed and name the database.
- **FR-025**: Visitors MUST NOT notice the daily call or be able to start it. Its access details MUST NOT be in the repository or in its output.
- **FR-026**: Automated tests MUST cover a successful call, a failed call and one failing database next to a working one, without using the live database. The README MUST explain what the daily call does, how to start it by hand and how to turn the schedule on again after 60 days without repository activity.

### Key Entities

- **App**: name, window title and size, and its place in the menu. Has one icon per theme.
- **Theme**: the existing set of looks, extended with the app icons. Three remain.
- **Startup windows**: the windows that are open when the page loads, with their order from back to front.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Visitors can choose another style with one click after the page has loaded, without opening anything first.
- **SC-002**: Every app is open within two clicks from the desktop, in every theme.
- **SC-003**: The desktop shows 0 elements outside the project icons, windows and taskbar.
- **SC-004**: All 15 theme icons (5 in each of the 3 themes) load without a broken image.
- **SC-005**: 0 menu items do nothing when chosen.
- **SC-006**: Choosing an app ten times in a row leaves exactly one window of that app.
- **SC-007**: Returning visitors with a saved debug theme always get a working WinXP desktop.
- **SC-008**: All Lighthouse scores are equal to or higher than the baseline.
- **SC-009**: In the first 7 days after release, both databases are read successfully at least once in every 48 hours.

## Assumptions

- "On startup" means every page load, not only a first visit. Which windows were open is not remembered.
- The theme name at the right of the taskbar stays; it looks like part of the taskbar and was not named as a leftover.
- Theme names keep their current spelling in the theme switcher.
- The original icons belong to Microsoft and Apple and are not free to use. The maintainer accepts this for a personal portfolio. The existing Windows icons may stay when they meet FR-011.
- App icons only appear where icons are shown today: the menu and the taskbar. Title bars get no icon.
- GitHub only runs a schedule from the default branch, so the daily call starts working once this spec is merged into `master`.
- The database host emails the owner about a week before it pauses a database. That is the safety net when the schedule has been turned off.
- The exact time of the daily call does not matter, and a run that is late or skipped once is acceptable.
- The daily call has no end-to-end test, because visitors see nothing of it (constitution principle IX asks for those only for user-facing behaviour).
- Only one window per app. Projects keep their current behaviour.
- The menu keeps its current look apart from its items and icons. Its items keep working as normal buttons and links that can be reached with the Tab key.
- The desktop front end is not designed or tested for mobile (constitution 1.2.0).
- Test layers, sabotage and Lighthouse are named because constitution principle IX asks for it.

## Out of Scope

- The real content of About me (#16) and changes to the contact form.
- A list of projects in the menu.
- New themes, maximizing windows and inactive title bars (#11).
- Remembering open windows between visits.
- Changes to signing in or the admin panel.
- Waking a paused database, backups and monitoring of the databases.
