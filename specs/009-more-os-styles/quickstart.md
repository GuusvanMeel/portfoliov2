# Quickstart: check the new styles

1. `npm run dev:test` and open the site.
2. The theme switcher shows Windows, Macintosh, Linux and Other systems, each from old to new. The present style is in view.
3. Choose every style and compare it with its reference sheet in `docs/style-core.md`: two windows (active and inactive),
   the open menu, a project window with pictures, a chosen icon, the Contact form, Tab.
4. Reload: the style stays, without a flash.
5. `npx vitest run features/theme components/ThemeSwitcher` and
   `npx cypress run --spec cypress/e2e/styles.cy.ts` go through every style.
