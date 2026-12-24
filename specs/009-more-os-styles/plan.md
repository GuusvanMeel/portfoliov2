# Implementation Plan: More styles of real operating systems

**Branch**: `009-more-os-styles` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

## Summary

27 definitions are added with the steps of `docs/style-core.md`. The contract gets two values, the family and the
year of a system, and the theme switcher uses them to show groups. No component learns the name of a style.

## Technical Context

- TypeScript 5 (strict), Next.js 16, React 19, Tailwind CSS 4, CSS modules. No new package and no new font file.
- Storage: only the existing `theme` cookie. No database change.
- Tests: Vitest (names, groups, contract against document, files, theme switcher) and Cypress (`cypress/e2e/styles.cy.ts`,
  which goes through every style by itself).
- Performance: the definitions are text in the client bundle; see research R4.
- Scale: 32 styles, 162 new icons, 7 to 10 new wallpapers as small SVG files.

## Constitution Check

- **I, II**: every style is a definition plus files. The switcher arranges by `system.family` and `system.year`, values of
  the definition, like `taskbar.edge`.
- **III**: looks are Tailwind classes in definitions; the layout of the groups is in the CSS module of the switcher.
- **IV**: grouping is a pure function in `features/theme/`, with a test.
- **VI**: the server still renders the style from the cookie; scrolling to the chosen tile happens after the first render.
- **VII**: the names of the groups are in `content/en.ts`.
- **VIII**: groups have real headings; tiles stay real buttons; contrast of 4.5:1.
- **IX**: new end-to-end tests, each sabotaged; results in `verification.md`.
- **XI**: parts that are equal in many styles (icon paths, modern scrollbar, symbols, usual sizes) are shared constants.

No violations. After the design (Phase 1) the check gives the same result.

## Project Structure

```text
features/theme/types.ts                 + system.family, system.year
features/theme/themeNames.ts            + 27 names
features/theme/themeFamilies.ts         groups of the switcher
features/theme/themes/<style>.ts        27 definitions
features/theme/themes/shared.ts         what many styles have in common
components/ThemeSwitcher/               groups, years, scroll to the chosen tile
public/icons/<style>/                   six icons each
public/scrollbars/<style>/              arrows, only for systems that have them
public/wallpapers/<style>.svg           only for systems with a well-known wallpaper
docs/style-core.md                      two parts, 27 reference sheets
```

## Complexity Tracking

| Deviation                                    | Why                                                          |
| -------------------------------------------- | ------------------------------------------------------------ |
| A branch of its own instead of `Development` | Asked by the maintainer; nothing is pushed to `Development`  |
