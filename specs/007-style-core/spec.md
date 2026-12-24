# Feature Specification: Style core and more faithful OS styles

**Feature Branch**: `007-style-core`

**Created**: 2026-12-24

**Status**: Implemented on `007-style-core`, waiting for review

**Input**: User description: "In a new branch, make a Core document that describes every type of styling this project needs: every button, every bar, every icon a style needs, documented and kept up to date, so new styles are easy to create. Then redo the 3 current styles with this setup and make them closer to their original counterparts. With budget left, add new styles with the same formula."

**Related issues**: #11 (more themes, active and inactive title bars). Part of the "Window chrome" step of `docs/backlog.md`. The issues are not changed by this spec.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - One document tells everything a style needs (Priority: P1)

The maintainer opens the core document and finds every part of the desktop that a style has to fill in: what it is, where the visitor sees it, which states it has and what the present styles do with it. The document cannot go out of date without the checks failing.

**Why this priority**: Without a complete list, every new style forgets parts or invents its own, and the present styles cannot be redone in the same way.

**Independent Test**: Compare the document with the parts on screen; then add a part to one side only and see the check fail.

**Acceptance Scenarios**:

1. **Given** the core document, **When** the maintainer looks up any button, bar, menu, field, icon or window part on the visitor's desktop, **Then** it is listed with its purpose and its states.
2. **Given** a style part that is missing in the document, or a documented part that no longer exists, **When** the checks run, **Then** they fail and name the part.
3. **Given** the steps in the document, **When** the maintainer adds a style, **Then** a missing part is reported before the site can be built, and no existing part of the desktop has to be changed.

---

### User Story 2 - The three styles look like the real systems (Priority: P1)

A visitor who knows Windows 98, Windows XP or Mac OS 8 recognises it at once: the window borders, title bar, buttons, menu, bar, fields, scrollbars and letters look like the original.

**Why this priority**: The OS illusion is the product (constitution I).

**Independent Test**: Put the desktop in each style next to pictures of the original and go through the list of recognisable features in FR-008 to FR-010.

**Acceptance Scenarios**:

1. **Given** two open windows in any style, **When** one is in front, **Then** its title bar looks active and the other one looks inactive in the way of that system.
2. **Given** the classic Mac style, **When** the desktop is shown, **Then** the bar is a menu bar at the top, menus open downwards, and a window closes with the box on the left of its title bar.
3. **Given** Windows 98 or Windows XP, **When** the desktop is shown, **Then** the bar is at the bottom, menus open upwards, and the close button is on the right of the title bar.
4. **Given** any style, **When** the visitor opens, drags, minimizes, restores and closes windows, **Then** everything works as before.

---

### User Story 3 - A project without a picture still has an icon (Priority: P2)

A project without a desktop picture shows the program icon of the chosen style instead of a bare square character.

**Why this priority**: It is the only icon that no style provides yet.

**Independent Test**: Show a project without a picture in each style.

**Acceptance Scenarios**:

1. **Given** a project without a desktop picture, **When** the desktop is shown, **Then** the program icon of the style is shown on the desktop, in the window and in the bar.

---

### User Story 4 - More styles with the same formula (Priority: P3)

A visitor can choose more systems. They are only added when the first three stories are finished and the maintainer's usage limit allows it.

**Why this priority**: It proves the formula, but the present styles come first.

**Independent Test**: Choose the new style and go through the same checks as for the others.

**Acceptance Scenarios**:

1. **Given** a new style, **When** it is added, **Then** only a name, a definition and its pictures are added, and the checks for all styles also cover it.

### Edge Cases

- The bar has another height or place per style, so the space for windows changes when the style changes: windows keep their place within that space and stay reachable.
- A window at the left edge in a style with buttons on the left can still be dragged back by its title bar.
- A long window title is cut off and never pushes the buttons away.
- A font that cannot be loaded or is not installed is replaced by one that looks like it; everything still fits.
- A browser without custom scrollbars shows its own in matching colours.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: There MUST be one core document that lists every style part of the visitor's desktop with its name, purpose, states and place.
- **FR-002**: The document MUST list every icon and symbol a style provides, with the size and file rules.
- **FR-003**: The document MUST list every size that may differ between styles.
- **FR-004**: The document MUST contain the steps to add a style, and a reference sheet of the original for every style with its sources and the places where the site differs on purpose.
- **FR-005**: An automatic check MUST fail when the document and the styles do not list the same parts.
- **FR-006**: A style MUST be complete: a missing part MUST be reported before the site can be built.
- **FR-007**: Every part of the visitor's desktop that is drawn in a style MUST get its look from that style only, also desktop icons, text fields, scrollbars, menu items, symbols on buttons and letters.
- **FR-008**: Windows 98 MUST have: double bevels, a blue gradient title bar that is grey when inactive, 16 × 14 title buttons with pixel symbols, a program icon in the title bar, a Start menu with a vertical banner, sunken fields, grey scrollbars with a dotted track and the bitmap system letter.
- **FR-009**: Windows XP MUST have: the blue Luna window with rounded top and thick borders, glossy blue buttons and a red close button, a paler inactive window, the green Start button, the multi-step blue bar with its lighter tray, a menu with a blue header, buttons with an orange hover edge and blue scrollbars.
- **FR-010**: Classic Mac MUST have the look of Mac OS 8: a striped title bar with a centred title that loses its stripes when inactive, the close box on the left and the collapse box on the right, a menu bar at the top with an apple menu, rounded buttons with a thick ring around the default one, and Chicago-like letters.
- **FR-011**: The window in front MUST look active and all others inactive.
- **FR-012**: A maximize button MUST only be shown as unavailable, because windows cannot be resized yet; it does nothing and is hidden from screen readers.
- **FR-013**: Every style MUST provide a program icon for projects without a picture.
- **FR-014**: Text on the visitor's desktop MUST have a contrast of at least 4.5:1 in every style.
- **FR-015**: Everything MUST keep working with mouse and keyboard, with a visible focus in every style.
- **FR-016**: New material MUST be drawn for this project or have a licence that allows its use, and MUST be credited in the repository.
- **FR-017**: A saved style choice of a visitor MUST keep working.

### Key Entities

- **Style**: a complete set of looks, sizes, symbols and icons for the desktop, chosen by the visitor.
- **Style part**: one thing a style fills in, with a name, a purpose and states.
- **Reference sheet**: what is typical for the original system, with sources and deliberate differences.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: 100% of the parts of a style are in the core document, and 100% of the parts in the document exist.
- **SC-002**: Every recognisable feature of FR-008, FR-009 and FR-010 can be pointed out on the desktop.
- **SC-003**: Adding a style changes no existing part of the desktop: only a name, a definition and pictures are added.
- **SC-004**: All behaviour that worked before still works in every style; all existing checks pass.
- **SC-005**: All measured text reaches a contrast of 4.5:1 in every style.

## Assumptions

- The admin panel and the sign-in page do not imitate an OS and are out of scope.
- "Classic Mac" means Mac OS 8 with the Platinum look, because the present icons are in colour.
- Sizes follow the original pixels, except for the bar. _Changed after the first review: see below._
- Desktop icons stay on the left in the classic Mac style: on the right the Contact window would cover the projects at startup.
- No clock, resizing, maximizing or sounds; those are other specs. No mobile look (constitution, mobile is separate).
- The icons that are already in the repository stay; missing ones are drawn for this project. _Changed after the first review: see below._
- The maintainer asked for a branch of its own and for no merge, which differs from the usual way of working on `Development`.

## Decisions of the maintainer after the first review (2026-12-24)

- The bar was too small in every style except Windows 7. It is now 40 px (Windows) and 36 px (Mac). Everything else
  keeps the sizes of the originals.
- When an original colour is hard to read, readable wins. The icon names of Windows XP stay as in the original.
- The app icons of Windows 98, Windows XP and Mac OS 8 are drawn again for this project. The start logos and the
  wallpapers stay for now.
- Visitors see the full names of the systems.
- The theme switcher shows a tile with the logo and the name of every style, with space between the tiles.
- Undecided: a Dock for Mac OS X. Open windows stay in the menu bar.

After the second review:

- The desktop always keeps 40 px free at the top and at the bottom, so icons and windows stay in place when the bar
  moves to the other side. The icons therefore start below that space, which replaces "at the top left without a
  gap" of FR-006 in spec 005.
- The symbol of the maximize button is in the middle of its button.
