# Feature Specification: More styles of real operating systems

**Feature Branch**: `009-more-os-styles`

**Created**: 2026-12-24

**Status**: Built on `009-more-os-styles`; the part `versions` of spec 008 is still to be filled in

**Input**: User description: "Go to a new branch and make multiple new styles. Think of more Windows OS's, maybe a Linux OS, everything you can think of. No own creations, only based on real OS's."

**Related issues**: #11 (more themes). The issues are not changed by this spec.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The visitor walks through the history of Windows and the Mac (Priority: P1)

A visitor who grew up with a certain Windows or Mac finds it in the theme switcher and recognises it at once: the windows, the bar, the menu, the buttons and the letters look like that version.

**Why this priority**: Most visitors know these systems, so this is where the illusion works best.

**Independent Test**: Choose each of the new Windows and Mac styles and compare the desktop with its reference sheet.

**Acceptance Scenarios**:

1. **Given** the desktop, **When** the visitor chooses a new Windows or Mac style, **Then** every part of the desktop changes to it, and the features in its reference sheet are there.
2. **Given** two open windows in a new style, **When** one is in front, **Then** it looks active and the other one inactive, in the way of that system.
3. **Given** a new style, **When** the visitor opens, drags, minimizes, restores and closes windows, **Then** everything works as in the present styles.
4. **Given** a chosen new style, **When** the visitor comes back later, **Then** the site opens in that style without a flash of another one.

---

### User Story 2 - The visitor discovers Linux and the forgotten systems (Priority: P2)

A visitor who knows Linux, or who had an Amiga, a NeXT or OS/2, finds that system too. Others discover systems they never saw.

**Why this priority**: It makes the portfolio stand out, but fewer visitors know these systems.

**Independent Test**: Choose each of the new Linux and other styles and compare the desktop with its reference sheet.

**Acceptance Scenarios**:

1. **Given** the desktop, **When** the visitor chooses a Linux or other style, **Then** the same holds as for story 1.

---

### User Story 3 - The visitor finds a style among many (Priority: P1)

The theme switcher shows the styles in four groups with a heading: Windows, Macintosh, Linux and other systems. In a group they are in the order in which they came out, with the year.

**Why this priority**: One list of more than thirty tiles without order cannot be used.

**Independent Test**: Open the theme switcher and find a given system with the mouse, with the keyboard and with a screen reader.

**Acceptance Scenarios**:

1. **Given** the theme switcher, **When** it opens, **Then** every style is in exactly one group, and each group is ordered by year.
2. **Given** the theme switcher, **When** it opens, **Then** the tile of the present style is in view.
3. **Given** the theme switcher, **When** the visitor chooses a style further down, **Then** the list does not jump.

### Edge Cases

- A letter that is not installed on the visitor's computer is replaced by one that looks like it; everything still fits.
- A system without a bar, a start menu or a minimize button (Macintosh System 1, NeXTSTEP, Windows 3.1) still needs a place for them: they get one in the look of that system, and the reference sheet says so.
- A system with only two or four colours keeps to those colours, also for hover, chosen and error states, and stays readable.
- A visitor with a saved style from before keeps it.
- A new style gives a project with several versions its tabs too, once spec 008 is on the same branch.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Every new style MUST imitate one existing operating system in one named version. There MUST NOT be invented systems, mixed versions or free variations.
- **FR-002**: The site MUST offer these Windows versions besides the present ones: Windows 1.0, 3.1, 95, 2000, Vista, 8, 10 and 11.
- **FR-003**: The site MUST offer these Mac versions besides the present ones: Macintosh System 1, Mac OS X Leopard, OS X Yosemite and macOS Big Sur.
- **FR-004**: The site MUST offer these Linux systems: Ubuntu 8.04, Ubuntu 24.04, Fedora, Kubuntu and Linux Mint.
- **FR-005**: The site MUST offer these other systems: Amiga Workbench 1.0, Atari TOS, GEOS, NeXTSTEP, IRIX, Solaris 9 with CDE, RISC OS 3, OS/2 Warp 4, BeOS R5 and ChromeOS.
- **FR-006**: Every new style MUST have a reference sheet with the version, the features by which people recognise it, colours and letters, sources, and what differs on purpose.
- **FR-007**: The bar, the menu, the title, the close button and the minimize button MUST be on the side where the original has them.
- **FR-008**: Every new style MUST follow all rules of the style core: complete, readable (4.5:1), with a visible keyboard focus, a bar of 36 to 40 px, and icons and windows that stay in place when the style changes.
- **FR-009**: Every style MUST have its own six icons in the way of that system. They and the symbols MUST be drawn for this project; no files of the original systems are copied.
- **FR-010**: The theme switcher MUST show the styles in groups, ordered by year, with the name and the year of each.
- **FR-011**: The theme switcher MUST show the tile of the present style when it opens.
- **FR-012**: The default style and the saved style of a visitor MUST stay as they are.
- **FR-013**: The site MUST NOT become noticeably slower for a visitor who never changes the style.

### Key Entities

- **Style**: as in spec 007, now also with the family it belongs to and the year in which that version came out.
- **Family**: Windows, Macintosh, Linux or other systems.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Visitors can choose from 32 styles, 27 of them new, and each is a real system with a year.
- **SC-002**: Every feature in the reference sheet of a new style can be pointed out on the desktop.
- **SC-003**: All checks that exist for the present styles also pass for every new one, including contrast and the size of the bar.
- **SC-004**: A visitor finds a named system in the theme switcher within 10 seconds.
- **SC-005**: No measured page scores lower on accessibility, best practices, SEO or performance than its limit.

## Clarifications

### Session 2026-12-24

The maintainer asked to go through every step without stopping, so these questions were answered with the most fitting choice and can be changed in the review.

- Q: Do nearly equal versions (Windows NT 4, ME, Mac OS X 10.3) get a style? → A: No. Only versions that a visitor can tell apart from the others.
- Q: May the original logos be used as start logos? → A: The files are not copied. A simple mark is drawn for this project that recalls the system, as the visitor has to recognise the tile. The names and marks belong to their owners, which the credits say.
- Q: What about a Dock, a launcher or a panel at the side? → A: Every style has one bar at the top or the bottom, as decided for Mac OS X in spec 007. The side is that of the bar with the open windows, or of the menu bar when the system has one.
- Q: Are new letter files added? → A: No. Styles use the letters of the system when the visitor has them, and otherwise one that looks like them.

## Assumptions

- The admin panel and the sign-in page are out of scope, and so is a mobile look (constitution).
- No clock, sounds, start-up screens or other behaviour of the systems; only their looks.
- Test layers: component tests (names, files, groups, complete definitions) and end-to-end tests (arrangement, contrast, choosing and keeping a style). The database is not changed.
- The work stays on its own branch, on the wish of the maintainer; it is not merged or pushed to `Development`.
- Spec 008 is being built at the same time and adds parts to the style core. Whichever comes second fills in the new parts.
