# Implementation Plan: Style core and more faithful OS styles

**Branch**: `007-style-core` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

## Summary

`features/theme/types.ts` becomes the complete contract of a style; `docs/style-core.md` describes every
field of it, and a test keeps the two equal. Components take every look from the definition, and sizes
from typed CSS variables. The three definitions are then written again from the reference sheets.

## Technical Context

- TypeScript 5 (strict), Next.js 16, React 19, Tailwind CSS 4, CSS modules. No new package.
- Two font files in `public/fonts/` (public domain, CC BY-SA 3.0), loaded only when a style uses them.
- Tests: Vitest (contract against document, icon files, grab area), Cypress (`cypress/e2e/styles.cy.ts`).
- No database change.

## Decisions

| Decision                                                              | Why                                                                                                             |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Sizes are `metrics`: a typed record of CSS variables on the desktop   | CSS modules keep the layout and read the variables; a missing size does not compile. Classes cannot override an unlayered CSS module |
| `taskbar.edge` and `startMenu.bannerSide` are values, not theme names | Components may arrange by a value of the definition (as `ghost.kind` already does), never by a theme name        |
| Symbols are glyphs: pixel rows or an SVG path in the definition       | No requests, sharp, and they follow the text colour                                                             |
| Scrollbars with `::-webkit-scrollbar`, `scrollbar-color` as fallback  | The only way to draw arrows and bevels; Firefox gets matching colours                                           |
| The maximize button is a decoration                                   | Windows that cannot be resized show it greyed out in the originals; #32 can make it work later                   |
| Grab area lies between the buttons left and right                     | The Mac close box is on the left; the old calculation assumed buttons on the right only                          |

## Constitution Check

- **II, III**: looks stay Tailwind classes in definitions, layout stays in CSS modules. The variables of
  `metrics` are set in one inline style, because they depend on the style chosen at runtime.
- **VI**: the bar's place and all sizes come from the definition the server already renders from the cookie.
- **VIII**: real buttons, visible focus, contrast of 4.5:1, decorations hidden from screen readers.
- **IX**: new end-to-end tests, each sabotaged; results in `verification.md`.
- **XI**: no dependency; unused global styles are removed.

## Complexity Tracking

| Deviation                                    | Why                                                                |
| -------------------------------------------- | ------------------------------------------------------------------ |
| A branch of its own instead of `Development` | Asked by the maintainer for this spec; pushing `Development` and merging are not allowed |
