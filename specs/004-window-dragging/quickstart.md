# Quickstart: Validating Window Dragging

## Prerequisites

- Test environment set up as in spec 002 (test database, `.env.test.local`)
- `npm ci`

## Automated checks

```powershell
npm run test:components
```

Expected: the tests for the limits, the `move` action and `DraggableWindow` pass
(rules: [contract](contracts/window-dragging.md)).

```powershell
npm run build:test
```

```powershell
npm run start:test
```

In a second terminal:

```powershell
npm run test:e2e
```

Expected: `windowDragging.cy.ts` passes, and `desktop.cy.ts` and `admin.cy.ts` pass unchanged.

## Manual scenarios

1. **Edges**: drag the contact window far past the left, right and bottom edge. Half of it stays
   visible each time, and one drag brings it back. At the top it stops at the edge.
2. **Corner**: drag it far into the lower right corner. It glides along the limit without jumping,
   and the page does not scroll.
3. **Taskbar**: the title bar never disappears behind the taskbar.
4. **Overshoot**: drag 300 px past a limit and move back. The window only follows again when the
   pointer is back where the window was grabbed.
5. **Grab points**: dragging works from the title and the empty bar, and not from `_`, `X` or the
   content. The buttons still work with the mouse and the keyboard.
6. **Ghosts**: in Win98, classicMac and debug the window stays in place and an empty outline moves,
   also visibly over other windows. In WinXP the window itself moves and is see-through. A click on
   the title bar shows no ghost.
7. **Interruption**: switch to another program with Alt+Tab during a drag. The ghost is gone and the
   window does not follow the pointer when you return.
8. **Minimize**: move a window, minimize and restore it. It is in the same place. Close it and open
   it again: it is in its starting place.
9. **Smaller browser**: put a window at the right edge and make the browser narrower. The window
   stays reachable. Repeat with a minimized window.
10. **Small browser window**: make the browser smaller than a project window and drag that window. The
    title bar stays reachable.

## Sabotage (constitution IX)

Break the behaviour behind each new E2E test, check that the test fails for that reason, restore it
and log it in `verification.md`. Examples: skip rule 4 of the limits, allow drags from buttons, move
the window together with the outline, do not store the position, ignore browser size changes.

## Lighthouse

```powershell
npm run lighthouse:ci
```

Expected: no category lower than the baseline measured before the first change.
