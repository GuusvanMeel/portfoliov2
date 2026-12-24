# Feature Specification: Theme Switcher With Four Buttons

**Feature Branch**: `010-theme-switcher-families`

**Created**: 2026-12-24

**Status**: Draft, ready for the plan

**Input**: User description: "Change the theme switcher again. I want to have 4 buttons: 1 for Windows, 1 Mac, 1 Linux and 1 Various, which opens all the options underneath there."

**Answers of the maintainer (2026-12-24)**: the window can show only the four buttons; every button has a logo, the best known one of its kind; the layout is option D, a drop-down menu.

**Related issues**: #11 (more themes). The issues are not changed by this spec.

**Replaces**: user story 3 and requirements FR-010 and FR-011 of spec 009, where all groups were shown below each other.

## Why

Since spec 009 there are 32 styles. The theme switcher shows them in one list that is more than three times as high as its window (about 1,340 to 1,600 px in a window of about 400 px). Visitors who do not scroll only see old Windows versions, and do not notice that there are Macs, Linux systems and others.

## Chosen Layout

A small window with the line of the present style and one row of four buttons. Pressing a button drops a menu with the styles of that kind from the button, over the window and the desktop. The menu closes after a choice, so every style that is tried takes two presses.

This was option D of five drawn examples. Also considered: A, the styles below the row in the same window; B, an unfolding list; C, folders that take the place of the buttons; E, a second window.

## Clarifications

### Session 2026-12-24

- Q: How do the black apple and the penguin stay visible on dark buttons? → A: All four logos have a thin light outline as part of the picture, the same in every style.
- Q: Where does the keyboard focus go when a visitor opens a menu? → A: It stays on the button. Tab goes into the menu, and tabbing out of it closes it.
- Q: Does the closed button of the present style's kind get a mark? → A: No. Only the line above the buttons names the present style.
- Q: How large are the logos of the styles in the menu? → A: 32 px in every style, as large as now, so the old pixel logos stay sharp.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The visitor sees at once what kinds of systems there are (Priority: P1)

The theme switcher shows only four buttons, each with a logo that everybody knows: **Windows**, **Mac**, **Linux** and **Various**. A press on one of them drops a menu with all styles of that kind.

**Why this priority**: This is the change that was asked for. On its own it already makes every style easy to find.

**Independent Test**: Open the site, press each of the four buttons and choose a style of each kind.

**Acceptance Scenarios**:

1. **Given** the site has just opened, **When** the visitor looks at the theme switcher, **Then** it shows the present style and the four buttons with logo and name, and no styles.
2. **Given** only the four buttons, **When** the visitor presses Linux, **Then** all five Linux styles are shown, and no styles of another kind.
3. **Given** the menu of Linux is open, **When** the visitor presses the button of Linux again, presses next to the menu, or presses Escape, **Then** the menu is gone and the style has not changed.
4. **Given** Linux is open, **When** the visitor opens Mac, **Then** the Mac styles are shown and the Linux styles are gone.
5. **Given** a menu is open, **When** the visitor looks at the four buttons, **Then** it is clear to which one the menu belongs, also without seeing colours.
6. **Given** the visitor opened a kind, **When** no style has been chosen yet, **Then** the desktop keeps its present style.

---

### User Story 2 - The visitor tries several styles (Priority: P1)

Choosing a style changes the desktop and closes the menu, so the visitor sees the result at once. The same button opens the menu again for the next one.

**Why this priority**: Trying several styles after each other is what most visitors do here.

**Independent Test**: Open one kind and choose all its styles, one after the other. Then reload the page.

**Acceptance Scenarios**:

1. **Given** the menu of Mac is open, **When** the visitor chooses a style, **Then** the desktop changes to it, the menu closes, and the line with the present style names it.
2. **Given** the present style is Windows XP, **When** the visitor opens Windows, **Then** Windows XP is marked as chosen and is in view.
3. **Given** the present style is Windows XP, **When** the visitor opens Various, **Then** nothing there is marked as chosen.
4. **Given** a visitor chose Ubuntu 8.04, **When** the visitor comes back later, **Then** the site opens in that style, and the theme switcher shows only the four buttons.

---

### User Story 3 - The visitor uses the keyboard or a screen reader (Priority: P2)

The four buttons and the styles can be used without a mouse.

**Why this priority**: The constitution asks for it, and the theme switcher is the first window on the screen.

**Independent Test**: Choose a style of another kind with only the keyboard, and check the names and states that a screen reader gets.

**Acceptance Scenarios**:

1. **Given** the focus is on a button of a kind, **When** the visitor presses Enter or Space, **Then** its menu opens or closes and the focus stays on the button. After a choice or Escape the focus is on that button again.
2. **Given** a menu is open, **When** the visitor uses only the keyboard, **Then** every style in it can be reached and chosen. Styles of closed menus are no stops.
3. **Given** a menu was opened with the keyboard, **When** the visitor presses Tab, **Then** the focus goes to the first style in it, and after the last style to what follows the button, and the menu closes.
4. **Given** a screen reader, **When** the focus is on a button of a kind, **Then** it gives the name of the kind and whether it is open. The logo has no name of its own, because the text says the same.

### Edge Cases

- **Many styles**: Windows has 11 styles and Various has 10. When they do not fit on the screen, the menu itself scrolls.
- **Window near an edge**: when there is no room below the button or at its side, the menu opens where it does fit. It never sticks out of the screen or goes behind the bar.
- **Dragging, minimizing or closing the window, or using another window**: the menu closes. When the window comes back, it shows only the four buttons.
- **Start menu**: opening the start menu closes the menu of the theme switcher, and the other way around.
- **Wide letters**: in styles with wide letters (such as Windows 1.0 and Amiga) the four names still fit on one line.
- **Style in black and white**: in Macintosh System 1 and Atari TOS the open button can only differ by black, white, lines and shape. The logos keep their own colours, as the logos of the styles do now.
- **Dark buttons**: the black apple and the penguin stay visible on every button, also when it is pressed, pointed at or open, because their light outline stands out against a dark button.
- **Mid-grey buttons**: on the grey of Windows 95, NeXTSTEP or Solaris neither white nor the colours of the flag stand out enough. The dark line around the flag and around the logos of Various does.
- **Slow connection**: the names are there before the logos, and nothing moves when a logo arrives.

## Requirements _(mandatory)_

### Functional Requirements

**The four buttons**

- **FR-001**: The theme switcher MUST have exactly four buttons for the kinds, in this order and with these names: "Windows", "Mac", "Linux", "Various".
- **FR-002**: Every button MUST show the best known logo of its kind above the name: the waving flag in four colours for Windows, the apple for Mac, and the penguin Tux for Linux. Various has no logo of its own and MUST show one picture made of four logos of its systems: ChromeOS, Amiga, NeXTSTEP and BeOS.
- **FR-003**: The four logos MUST be the same in every style, each with a thin light outline that is part of the picture. The flag and the picture of Various also have a thin dark line just inside that outline. They MUST be drawn for this project, or be material that may be used, and MUST be in the credits of `README.md` with their real source. The apple of Simple Icons MUST NOT be used. The Windows XP logo that is already in the project may be used again, with the outline added.
- **FR-004**: When the theme switcher opens, it MUST show only the line with the present style and the four buttons. No menu is open.
- **FR-005**: Pressing a button MUST open a menu with all styles of its kind. At most one menu is open at any time: pressing another button closes the first and opens the other.
- **FR-006**: The menu MUST start at its button, with a gap of at most 4 px, and lie over the window and the desktop. It MUST close after choosing a style, after pressing the same button again, after pressing anywhere else, after Escape, when the keyboard focus leaves the button and its menu, when the window is dragged, minimized or closed, and when the browser window changes size.
- **FR-007**: Opening or closing a kind MUST NOT change the style of the desktop.
- **FR-008**: The headings between the groups MUST be removed, because the buttons say the same.

**The styles**

- **FR-009**: Every style MUST belong to exactly one kind. Windows holds the Windows versions, Mac the systems of Apple, Linux the Linux systems, and Various all others. All 32 present styles stay available.
- **FR-010**: Every style MUST be one line in the menu, with its logo of 32 × 32 px, full name and year, in the order from old to new, with a mark on the chosen one that is not only a colour.
- **FR-011**: When the menu with the present style opens, the chosen line MUST be completely in view. When a menu does not fit on the screen, it MUST scroll, and it MUST NOT stick out of the screen or go behind the bar.
- **FR-012**: Styles of closed kinds MUST NOT be visible, reachable with the keyboard, or present for screen readers.
- **FR-013**: Which menu is open is not saved for a next visit.
- **FR-014**: The logos of styles MUST NOT be requested before their kind is opened, except those that the desktop already uses for something else.

**Look and use**

- **FR-015**: The four buttons MUST look like controls of the present style, in every style, with a state for normal, pointed at, pressed, open and focused, each of which looks different from normal. The open one MUST differ from the others by more than colour. A closed button MUST NOT show that the present style is of its kind; the line above the buttons names that style. The menu MUST look like a menu of the present style, with a state for normal, pointed at, focused and chosen.
- **FR-016**: The look MUST come from the style core. When it needs a new part, `docs/style-core.md` describes it and every style fills it in; no component may ask for the name of a style.
- **FR-017**: All texts on the buttons and in the menu MUST have a contrast of at least 4.5:1 in every style and state, fit on one line, and not be cut off. Every logo of a kind MUST have a contrast of at least 3:1 with its button in every style and state, through its light outline, its dark line or its own main colour.
- **FR-018**: The size and the place of the window MUST stay the same when a menu opens or closes. The window is only as high as the line and the four buttons need.
- **FR-019**: The buttons and the styles MUST be real buttons that work with mouse, Tab, Enter and Space. Opening a menu MUST leave the focus on its button, and the styles MUST follow that button in the order of Tab. The four buttons MUST tell assistive technology their name and whether their menu is open, and the styles which one is chosen.
- **FR-020**: The names of the kinds MUST be in the central text file.
- **FR-021**: Adding a style later MUST only need its definition with its kind. It then appears under the right button by itself.

**Quality**

- **FR-022**: Component tests MUST cover: the four buttons with their order, names and logos; the start without a menu; opening a menu, changing to another one, and every way to close it; the styles of each kind, with every style in exactly one; choosing a style and its mark; the focus after opening, after a choice and after Escape, and when Tab leaves the menu; the names and states for assistive technology; and that nothing moves when a logo arrives late.
- **FR-023**: End-to-end tests MUST cover: only four buttons at the start; choosing a style of each kind with the mouse, and one with only the keyboard; the start after a reload; the chosen style in view; in all styles the fit, the contrast and the states of the buttons and the menu, and that every state looks different from normal; the menu inside the screen with the window near each edge and in a low browser window; the unchanged window; and that logos of styles load only after their menu is opened.
- **FR-024**: The present end-to-end tests that look at all tiles at once MUST be changed to open each menu. What they protect (every style is offered, names fit, the order, the chosen style in view) MUST stay protected. The space between the tiles is no longer tested, because there are no tiles any more.
- **FR-025**: Every new or changed end-to-end test MUST be sabotaged locally to prove that it fails for the intended reason, and this MUST be logged in the verification notes of this spec.
- **FR-026**: No Lighthouse score may be lower than before this spec, on every measured page. Only scores from the same place are compared, each the median of three runs: local with local, and the pipeline with the last green pipeline run on `Development` before this spec. Performance may be at most 2 points lower, because it differs that much between equal runs.
- **FR-027**: When the spec is done, `docs/style-core.md`, `docs/backlog.md` and `README.md` MUST be up to date, and the drawn examples of the layouts MUST be removed.

### Key Entities

- **Kind**: one of the four groups. In the code it is `ThemeFamily`, the name it already has there. Has a name, a logo and one or more styles in the order of their year. It is the family that a style already has since spec 009, now with a logo; two of the names on the screen change: "Macintosh" becomes "Mac" and "Other systems" becomes "Various".
- **Style**: an existing entity, not changed.
- **Theme switcher window**: an existing entity, now smaller, with at most one open menu.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: At 1280 × 720 all four buttons are completely visible when the site opens, without scrolling, in 100% of the styles.
- **SC-002**: From the start, every one of the 32 styles can be chosen with two presses, and with scrolling inside one menu at most.
- **SC-003**: When the site opens, 0 logos of the list of styles are requested, except that of the present style, which is on the start button too. Before this spec there were 17, in Chromium on a first visit.
- **SC-004**: The window moves 0 pixels and keeps its size when a menu opens or closes, and 100% of every open menu is on the screen and clear of the bar.
- **SC-005**: 100% of the texts on the buttons and in the menus reach a contrast of 4.5:1 in every style and state.
- **SC-006**: Visitors with a saved style keep it: 0 saved choices are lost.

## Assumptions

- The present tiles, three next to each other, are replaced by the lines of the menu. Their parts in the style core are changed or removed in the plan.
- The start menu of each style is the example for the look of the menu. Whether it can be reused as it is, is a choice for the plan.
- The window becomes much smaller. The plan checks that the place where it opens still suits the other start windows.
- "The best known logo" of Windows is the waving flag in four colours, in the form of Windows XP: it was used from 1992 to 2012, and XP is the default style of this site. The plain blue window of Windows 11 is the alternative.
- The apple is one plain dark apple with the light outline, and not the one in six colours, which older visitors know but younger ones do not.
- The four systems in the picture of Various were chosen because their logos stay recognisable when they are small.
- ChromeOS stays in Various. It is built on Linux, but visitors know it as a system of its own, and spec 009 placed it there.
- The names and logos of the systems are trademarks of their owners, as the credits in `README.md` already say.
- As the constitution says, only the desktop is covered. Mobile is not part of this spec.

## Dependencies

- Spec 009 with the 32 styles and their families, on `Development`.
- The style core of spec 007.

## Out of Scope

- New styles, or changes to the look of present ones outside the theme switcher.
- A search field, favourites, or a button for a random style.
- Saving which kind was open last.
- Subgroups, such as separate buttons for old and new Windows versions.
- A change of the title, the icon or the place in the start menu of the theme switcher.
