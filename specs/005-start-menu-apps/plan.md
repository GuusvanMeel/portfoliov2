# Implementation Plan: Apps in the Start Menu

**Branch**: none; built directly on `Development` | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/005-start-menu-apps/spec.md`

## Summary

The GuusOS menu opens Theme switcher, About me and Contact, and the desktop only keeps the project
icons. Each app has at most one window, a rule that lives in the window reducer. The theme switcher and
Contact are open from the start, with starting places that leave room for About me. Every theme brings
its own five icons as data, taken from the original operating systems. The debug theme goes. Separately,
a small GitHub Actions workflow reads from the live and the test database every day, so neither is
paused.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 22
**Primary Dependencies**: Next.js 16, React 19, `react-rnd` 10.5 (container only), GitHub Actions — no new dependencies
**Storage**: Windows in memory only; theme in the existing cookie; Supabase is only read by the daily call
**Testing**: Vitest browser project (reducer, starting places, start menu), Vitest node project (icon files, daily call), Cypress E2E, Lighthouse CI
**Target Platform**: Current desktop browsers; Vercel (production), GitHub Actions (CI and daily call)
**Project Type**: Web application (single Next.js project) with one maintenance script
**Performance Goals**: No Lighthouse regression; icons of at most 30 KB each
**Constraints**: No component branches on a theme name; no overlap of the three apps at 1280 × 720; desktop only; push once
**Scale/Scope**: 2 new components, 1 new hook, 1 new script and workflow, 15 icon files, 3 themes, about 20 changed source and test files

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle                    | Status | Notes                                                                                                                                                     |
| ---------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. OS metaphor               | Pass   | Apps open from the start menu, like in the real systems; app content is untouched                                                                         |
| II. Themes are data          | Pass   | `icons` in the theme definition; a missing icon fails the type check; no branch on a theme name                                                           |
| III. Styling responsibility  | Pass   | Icon scaling is a Tailwind class in the theme; layout stays in the CSS module of each component                                                           |
| IV. Logic separate from view | Pass   | `useStartMenu` and the reducer hold the behaviour; the menu moves out of `Taskbar`                                                                        |
| V. Server-first data         | Pass   | No client gets data access. The daily call is a maintenance script outside the app, like `resetTestDatabase.ts`; secrets stay in GitHub                    |
| VI. Hydration-safe           | Pass   | Startup windows are fixed starting state; windows are still drawn in the browser only                                                                     |
| VII. English                 | Pass   | Menu texts stay in `content/en.ts`; unused texts are removed                                                                                              |
| VIII. Accessibility/SEO      | Pass   | Menu follows its button in the Tab order, Escape works, focus returns; icons have an empty `alt`; server-rendered headings unchanged                       |
| IX. Testing                  | Pass   | Component, node and E2E tests in this spec; each new or changed E2E test sabotaged and logged. The daily call is not user-facing, so it has no E2E test   |
| X. Conventions               | Pass   | `StartMenu/`, `ThemeIcon/`, `useStartMenu.ts`, `@/` imports; scripts keep relative `.ts` imports because they run in plain Node                           |
| XI. Keep it simple           | Pass   | No new dependency; debug theme, unused texts, props and the empty `ClassisMac` folder are removed                                                         |

**Post-design re-check**: Pass, no violations; Complexity Tracking not needed.

## Design Overview

1. **One window per app** — `open` in the reducer focuses the existing window of a menu app
   ([data model](./data-model.md#windowaction-open-changed), research R1).
2. **Startup** — the reducer starts with the theme switcher (front, active) and Contact (R2).
3. **Starting places** — each app definition has a `StartPlace`, calculated with the drawn width, so the
   three apps fit next to each other at 1280 px (R3).
4. **Start menu** — a new `StartMenu` component with the `useStartMenu` hook replaces the menu inside
   `Taskbar`. It lists `menuApps` and the Admin login link, and returns the focus to the GuusOS button
   ([contract](./contracts/start-menu-and-windows.md), R6).
5. **Icons** — `ThemeIcon` shows an icon of the current theme in the menu, the GuusOS button and the
   taskbar entries (R4, R5).
6. **Desktop** — the fixed theme switcher and the three app icons go; `DesktopIcon` only shows projects.
7. **Debug theme** — removed; existing fallbacks handle saved values (R7).
8. **Daily call** — a workflow of its own and a script without dependencies
   ([contract](./contracts/daily-call.md), R9).

## Project Structure

### Documentation (this feature)

```text
specs/005-start-menu-apps/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/start-menu-and-windows.md
├── contracts/daily-call.md
├── checklists/requirements.md
├── tasks.md             # /speckit-tasks
└── verification.md      # during implementation
```

### Source Code (repository root)

```text
features/windows/
├── types.ts                       # changed: MenuApp
├── appDefinitions.tsx             # changed: menuApps, StartPlace; no icon or desktopLabel
├── windowPlacement.ts             # changed: StartPlace
├── windowReducer.ts               # changed: one window per app, two startup windows
└── {windowPlacement,windowReducer,useWindowManager}.test.ts(x)   # changed
features/desktop/
├── useStartMenu.ts                # new: open state, Escape, press outside, focus
features/theme/
├── types.ts                       # changed: icons replaces assets
├── themeNames.ts                  # changed: no debug
├── themes/{win98,winXp,classicMac,index}.ts   # changed: icons
├── themes/debug.ts                # removed
├── iconFiles.server.test.ts       # new: every theme has five valid files
└── {themeNames,themeMigration}.test.ts        # changed: debug is not valid
components/
├── StartMenu/StartMenu.{tsx,module.css,test.tsx}   # new
├── ThemeIcon/ThemeIcon.tsx        # new
├── Taskbar/Taskbar.{tsx,module.css}   # changed: uses StartMenu and ThemeIcon
├── Desktop/Desktop.tsx            # changed: no fixed theme switcher, no app icons
├── DesktopIcon/DesktopIcon.tsx    # changed: project icons only
└── DraggableWindow/DraggableWindow.{tsx,test.tsx}  # changed: StartPlace, drawn width
content/en.ts                      # changed: no desktop labels, no "Projects" menu text
public/icons/{Win98,WinXP,classicMac}/   # 15 PNG files; ClassisMac removed
scripts/
├── keepDatabasesActive.ts         # new
└── keepDatabasesActive.server.test.ts   # new
.github/workflows/
├── keep-databases-active.yml      # new
└── main.yml                       # changed: list of tested flows in the summary
cypress/
├── support/windows.ts             # changed: openApp uses the menu
├── e2e/startMenu.cy.ts            # new
└── e2e/{desktop,windowDragging}.cy.ts   # changed: startup, themes, debug
README.md                          # changed: themes, icons and credits, daily call
docs/backlog.md                    # updated at the end; issues #41, #49 and #50; spec numbers
```

**Structure Decision**: Single Next.js project, following the existing `features/` and `components/`
layout. The daily call sits next to the other maintenance scripts.

## Order of Work

1. Lighthouse baseline: the last result of spec 004 (same app code).
2. Reducer, starting places and startup windows, with their tests (US1, US2).
3. `StartMenu` and `useStartMenu`; only then remove the desktop icons and fixed theme switcher (US1).
4. Icons per theme (US3), then the debug theme (US4).
5. Daily call (US5), independent of the rest.
6. End-to-end tests with sabotage, documentation, one push.

## Needed from the maintainer

- Approval to download the 13 icon files listed in research R4, before the icons are added (US3).
- After the merge into `master`: start the daily call once by hand.

## Risks

| Risk                                                                        | Handling                                                                                                                  |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| The theme switcher now covers part of the desktop in existing drag tests    | It starts at 288–568 px in the 1440 px test browser, outside today's drag targets of `chooseTheme`; checked per test       |
| Icons from different sources do not look like one set                       | One source per theme where possible (R4); compared side by side in each theme before the push                             |
| Fewer server-rendered elements on the desktop change the Lighthouse score   | Headings and text for search engines are separate and stay; Lighthouse is compared before the merge                       |
| The daily call cannot be tried on GitHub before the merge                   | The script is tested with fake answers and run locally against the test database; first run by hand right after the merge |
| Five reads a day are not enough activity for Supabase                       | Supabase emails a week ahead; the number is one constant                                                                  |
