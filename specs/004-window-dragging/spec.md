# Feature Specification: Window Dragging

**Feature Branch**: `004-window-dragging`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Window dragging must work better. Windows show ghosting while they are dragged. The whole title bar is a drag handle, except the minimize and X buttons. Windows may be dragged partly off screen, but never more than 50%, and the title bar must always stay visible so a window can always be dragged back. Windows may also stick out on the left, right and bottom, as long as enough of the title bar stays visible to drag them back. Related issue: #23 (ghosting)."

**Issues**: resolves #23 and #47

## Clarifications

### Session 2026-12-24

- Q: What does a window look like while it is dragged? → A: It depends on the theme: Win98 and classic Mac show only an outline, as those systems did; WinXP shows the whole window translucent.
- Q: Should a minimized window return to the place it was dragged to? → A: Yes. After closing it or reloading the page it starts at its starting position again.
- Q: What does the window itself do while only its outline is dragged? → A: It stays in its old place with its normal look and jumps to the outline on release, as Win98 and classic Mac did.

## Terms

- **Work area**: the visible desktop without the taskbar.
- **Grab area**: the part of a window's title bar that starts a drag, which is the whole bar except its buttons.
- **Ghost**: what moves along with the pointer during a drag, depending on the theme.
  - _Translucent ghost_: the window itself moves and is see-through.
  - _Outline ghost_: an empty border with the size of the window moves; the window stays in its old place with its normal look and jumps to the outline on release.

Where this spec says that a window moves, stops or stays within limits during a drag, this applies to the outline in themes with an outline ghost.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Place a window partly off screen and always get it back (Priority: P1)

A visitor drags a window past the left, right or bottom edge to make room on the desktop. The window stops before more than half of it is gone, and its title bar never disappears, so the visitor can always drag it back.

**Why this priority**: This is the core of the request. Today windows are locked inside the full desktop, which leaves no room to move them aside, and a title bar can end up hidden behind the taskbar.

**Independent Test**: Drag a window as far as possible towards every edge and corner, release it, check what is still visible, and drag it back to the middle.

**Acceptance Scenarios**:

1. **Given** an open window, **When** the visitor drags it far past the left or right edge, **Then** it sticks out on that side and stops when half of the window is still visible.
2. **Given** an open window, **When** the visitor drags it far down, **Then** its lower part disappears behind the taskbar and it stops when half of the window is still visible, with the full height of the title bar above the taskbar.
3. **Given** an open window, **When** the visitor drags it far up, **Then** the top of the title bar stops at the top of the work area.
4. **Given** an open window, **When** the visitor drags it diagonally into a lower corner, **Then** at least half of its total area stays visible, not half per direction.
5. **Given** a window released at any of these limits, **When** the visitor drags it by the visible part of its title bar, **Then** it can be moved fully back into view in one drag.

---

### User Story 2 - Grab a window anywhere on its title bar (Priority: P1)

A visitor grabs a window anywhere on the title bar, including the title text and empty space, and the window follows the pointer. The minimize and X buttons only do their own job.

**Why this priority**: Predictable grabbing is the basis for all other drag behaviour, and accidental drags from the buttons feel broken.

**Independent Test**: Try to start a drag from the title text, the empty part of the bar, each button and the window content.

**Acceptance Scenarios**:

1. **Given** an open window, **When** the visitor drags from the title text or an empty part of the title bar, **Then** the window moves and the grabbed point stays under the pointer until a limit is reached.
2. **Given** an open window, **When** the visitor presses the minimize or X button and moves the pointer, **Then** the window does not move and shows no ghosting.
3. **Given** an open window, **When** the visitor clicks the minimize or X button, **Then** the window is minimized or closed as today.
4. **Given** an open window, **When** the visitor drags from the window content, **Then** the window does not move.
5. **Given** a window behind another window, **When** the visitor starts dragging it, **Then** it comes to the front and becomes the active window.

---

### User Story 3 - See a ghost while dragging (Priority: P2)

While a window is being dragged the visitor sees a ghost in the style of the current theme, which shows where the window will end up and what is behind it.

**Why this priority**: It adds to the classic OS feeling (issue #23), but dragging is already useful without it.

**Independent Test**: In every theme, drag one of two overlapping windows and compare both windows before, during and after the drag.

**Acceptance Scenarios**:

1. **Given** two overlapping windows in any theme, **When** the visitor drags one, **Then** there is a ghost of that window only and the other window does not change.
2. **Given** the Win98 or classic Mac theme, **When** the visitor drags a window, **Then** only an empty outline moves, everything inside the outline stays fully visible, and the window stays in its old place until release.
3. **Given** the Win98 or classic Mac theme and a drag in progress, **When** the visitor releases, **Then** the outline disappears and the window appears exactly where the outline was.
4. **Given** the WinXP theme, **When** the visitor drags a window, **Then** the window and its content stay recognizable and what is behind it shows through.
5. **Given** a drag in progress in any theme, **When** the visitor releases or the drag is interrupted, **Then** the ghost is gone and the window looks normal at the last allowed position.
6. **Given** an open window, **When** the visitor clicks the title bar without moving, **Then** no ghost appears.

---

### User Story 4 - A minimized window returns to its place (Priority: P3)

A visitor drags a window somewhere, minimizes it and restores it from the taskbar. It comes back exactly where it was.

**Why this priority**: Without it, minimizing undoes the visitor's arrangement, but the other stories work without it.

**Independent Test**: Drag a window, minimize it, restore it and compare its position.

**Acceptance Scenarios**:

1. **Given** a window that was dragged, **When** the visitor minimizes and restores it, **Then** it appears at the same position, in front.
2. **Given** a minimized window and a browser that was made smaller in the meantime, **When** the visitor restores it, **Then** it appears at the nearest position within the limits.
3. **Given** a window that was dragged and closed, **When** the visitor opens it again, **Then** it appears at its starting position.

---

### Edge Cases

- **Fast movement**: if the pointer jumps far past an edge or leaves the browser, the window stays within its limits at every moment, not only after release.
- **Pointer returns after overshooting a limit**: the window starts following again once the pointer is back at the point where it was grabbed.
- **Released outside the browser, or the drag is cancelled**: the drag ends; the window does not stay stuck to the pointer or remain a ghost.
- **Browser made smaller**: windows that now break the limits are moved back within them, also when it happens during a drag.
- **Window larger than the work area** (small browser windows): "half" is measured against the largest part of the window that could fit on screen, and the grab area stays reachable.
- **Very narrow windows** (e.g. the theme switcher): the visible half may consist mostly of buttons, so a minimum width of grab area stays visible too.
- **Theme changed**: switching themes does not move windows.

## Requirements *(mandatory)*

### Functional Requirements

**Grabbing**

- **FR-001**: Visitors MUST be able to start a drag from anywhere in the grab area: the title text, empty space and the gaps around the buttons.
- **FR-002**: The minimize and X buttons and the window content MUST NOT start a drag. The buttons MUST keep their current mouse and keyboard behaviour.
- **FR-003**: While a window is within its limits, the grabbed point MUST stay under the pointer. After release the window MUST be exactly where its ghost was last shown.
- **FR-004**: Starting a drag MUST bring the window to the front and make it active.

**Limits**

- **FR-005**: Windows MUST be able to stick out of the work area on the left, right and bottom, but not at the top.
- **FR-006**: At least 50% of a window's total area MUST stay visible inside the work area, including after diagonal movement. For a window that does not fit in the work area, this is 50% of the largest area that could be visible.
- **FR-007**: The title bar MUST stay visible over its full height, and never behind the taskbar. At least 24 pixels of the width of the grab area MUST stay visible. When FR-006 and FR-007 give different limits, the stricter one applies.
- **FR-008**: The limits MUST hold when a window opens, during the whole drag, after release and after the browser size changes.

**Ghosting**

- **FR-009**: The ghost of the dragged window MUST be visible from the first movement of a drag until the drag ends for any reason. Other windows MUST NOT change.
- **FR-010**: Every theme MUST define its own ghost: an outline ghost for Win98, classic Mac and debug, and a translucent ghost for WinXP. A new theme MUST be able to choose either without other changes (constitution principle II).
- **FR-011**: The ghost MUST have the same size as the window and MUST follow the limits. With an outline ghost, the window itself MUST keep its place and normal look until the drag ends. The outline MUST be visible on the theme's wallpaper and on top of all windows, but behind the taskbar.

**Position after minimizing**

- **FR-012**: A restored window MUST return to the position it had when it was minimized, adjusted to the limits if needed. A window that is closed and opened again MUST start at its starting position.

**Quality**

- **FR-013**: Unit and component tests MUST cover the limit calculation (every edge, corners, windows larger than the work area, narrow windows), the start and end of ghosting, and the remembered position.
- **FR-014**: End-to-end tests MUST cover allowed and refused grab points, the limit at every edge and in a lower corner, dragging back, ghosting in every theme (including the window staying in place under an outline ghost and landing on it), minimizing and restoring a moved window, and a smaller browser window.
- **FR-015**: Every new or changed end-to-end test MUST be sabotaged locally to prove it fails, and each sabotage MUST be logged in the spec's verification notes.
- **FR-016**: Lighthouse scores MUST NOT regress.
- **FR-017**: When the spec is done, issues #23 and #47 (the debug theme's invalid outline style, replaced by its outline ghost) and `docs/backlog.md` MUST be updated, including the spec numbers that shift because this spec takes number 004.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In 100% of the tested drags to an edge or corner, at least half of the window and a usable part of its title bar stay visible, and one drag brings the window fully back when it fits the work area.
- **SC-002**: 100% of tested points in the grab area start a drag; 0% of tested points on the buttons and content do.
- **SC-003**: In every theme, exactly one ghost is visible during a drag, and none before or after it.
- **SC-004**: A moved window returns to the same position in 100% of tested minimize and restore actions when the browser size is unchanged.
- **SC-005**: No sequence of dragging, minimizing and resizing the browser leaves a window that cannot be dragged back.
- **SC-006**: Lighthouse scores are equal to or better than before.
- **SC-007**: Every new or changed end-to-end test has a logged sabotage run that failed as expected.

## Assumptions

- "The title bar must always be visible" means its full height and a grabbable part of its width, not its full width. This follows from the earlier choice that windows may stick out on the left and right.
- 24 pixels is the smallest part of a title bar that is still comfortable to grab.
- The debug theme gets an outline ghost because it already tries to draw an outline today.
- The constitution uses `react-rnd` for dragging "until a spec decides otherwise". This spec decides that: its limits and outline ghosts need more than that library offers, so it only remains the window container. The choice of library itself stays with #21.
- Window positions are not kept after closing a window or reloading the page, as today.
- Touch dragging keeps working for touchscreen laptops. Phones are not considered or tested; the mobile OS is a separate front end (#30).

## Out of Scope

- Resizing windows (#32), comparing drag libraries (#21), and maximizing or inactive title bar styles (#11).
- Moving windows with the keyboard.
- Snapping windows to edges or to each other.
