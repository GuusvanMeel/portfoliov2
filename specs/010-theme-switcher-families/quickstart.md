# Quickstart: check the theme switcher

Needs `.env.test.local`. Everything runs against the test database.

## By hand

1. `npm run build:test`, then `npm run start:test`, and open <http://localhost:3000> at 1280 × 720. Not the development server:
   it is slower and writes an `AGENTS.md` in the project.
2. The theme switcher is low: the line with the present style and four buttons with a logo. No menu is open. The network
   panel shows no `TaskbarLogo.png` except that of the present style.
3. Press Linux: five styles from old to new, right at the button. Press Mac: the menu changes. Press next to it: it closes.
4. Choose a style of each kind. The desktop changes, the menu closes, and the window stays in its place.
5. Open the kind of the present style: its line has a check mark and is in view.
6. Drag the window to each edge and open Windows there. The menu is completely on the screen and clear of the bar. Make the
   browser window low: the menu scrolls.
7. With only the keyboard: Tab to a button, Space, Tab through the styles, Space. The focus is on the button again. Escape
   closes too, and so does Tab after the last style.
8. Look at every style: the buttons, the open one, a chosen line, and all four logos. Compare with `docs/style-core.md`.
9. Reload: the style stays, and no menu is open.

## Tests of what changed

These do not depend on each other, so they can run at the same time.

```powershell
npx vitest run --browser.headless components/ThemeSwitcher components/StartMenu components/DraggableWindow hooks features/theme features/windows
```

```powershell
npx cypress run --spec "cypress/e2e/themeSwitcher.cy.ts,cypress/e2e/startMenu.cy.ts,cypress/e2e/styles.cy.ts"
```

Cypress needs the site: first `npm run build:test`, then `npm run start:test`.

## At the end of the spec, once

`npm run lint`, `npm run typecheck`, `npm run format:check`, all Vitest tests, the build, all end-to-end tests, and Lighthouse
compared as in [research R9](./research.md). Sabotage results go in `verification.md`.
