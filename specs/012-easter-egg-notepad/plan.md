# Implementation Plan: DO NOT PRESS and Notepad

**Branch**: `Development` (no branch of its own) | **Date**: 2026-12-24 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/012-easter-egg-notepad/spec.md`

## Summary

Two new windows in the existing window manager: `notepad` and `error`. Two icons after the projects open them. A hook opens ten
error windows on a timer and starts the sound of the style with each. Every style gets two new parts: a Notepad icon and an
error sound. The text of the notepad is kept in the browser.

## Technical Context

- **Language and framework**: TypeScript 5 (strict), Next.js 16.5, React 19, Tailwind CSS 4, CSS modules. No new package.
- **Storage**: `localStorage`, one entry `notepad`. No database change, no cookie.
- **Sound**: Web Audio of the browser, small MP3 files in `public/sounds/`.
- **Testing**: Vitest in Chromium (logic, hook, components, sound files) and in Node (style core, icon files); Cypress
  (`easterEgg.cy.ts` and `notepad.cy.ts` new, `startMenu.cy.ts` changed); Lighthouse.
- **Platform**: desktop browsers.
- **Performance**: 0 sounds are loaded when the site opens. Each sound is at most 20 KB.
- **Constraints**: ten windows in 2 seconds, quiet after 3, all windows between the bars at 1280 × 720.
- **Scale**: 32 styles, 32 Notepad icons, 26 sounds, 40 messages.

Nothing is left to clarify; see [research.md](./research.md).

## Constitution Check

| Principle | Result                                                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| I         | Both are icons on the desktop that open windows. The content of the notepad and of an error message does not know the window around it            |
| II        | Icon and sound are parts of the definition. The kind for the messages is `system.family`. No component asks for the name of a style               |
| III       | Looks are the existing classes of the definitions; sizes are in CSS modules of the components                                                    |
| IV        | The series, the choice of messages, the sound and the note are in `features/`; components draw                                                   |
| V         | Not touched                                                                                                                                      |
| VI        | Windows are only drawn in the browser, and the note is read when its window opens. Both renders stay equal                                       |
| VII       | All texts and messages are in `content/en.ts`                                                                                                    |
| VIII      | Icons open with Enter, the focus follows the error windows, every button and field has a name                                                    |
| IX        | Component and end-to-end tests are part of this spec; every new or changed end-to-end test is sabotaged                                          |
| X         | Names and imports follow the conventions                                                                                                         |
| XI        | No package. The error windows use the window manager that exists                                                                                 |

No violations, before the research and after the design.

## Project Structure

### Source code

```text
components/DesktopIcon/DesktopIcon.tsx, .test.tsx   Enter opens; a theme icon of choice; tells when it is pointed at
components/apps/NotepadApp/                         new: the text field
components/apps/ErrorApp/                           new: symbol, message and OK
components/Desktop/Desktop.tsx                      the two icons; error windows without icon, minimize or entry in the bar
components/WindowIcon/, components/Taskbar/         types: no error windows
features/errors/pickMessages.ts, .test.ts           new: ten different messages, at least two of the own kind
features/errors/errorSound.ts, .test.ts             new: load and play a sound
features/errors/errorSounds.test.ts                 new: length and loudness of the files
features/errors/useErrorSeries.ts, .test.tsx        new: the ten windows after each other, and the focus
features/notepad/note.ts, .test.ts                  new: the text of the visitor
features/windows/types.ts, windowReducer.ts,
  useWindowManager.ts, appDefinitions.tsx           two kinds of windows, opening in a place, closing a series
features/windows/windowPlacement.ts                 the places of the ten windows
features/theme/types.ts, themes/*.ts                icons.files.notepad and sounds.error
content/en.ts                                       names, texts and 40 messages
public/icons/<style>/Notepad.png                    32 new
public/icons/doNotPress.png, public/icons/error.svg new, the same in every style
public/sounds/*.mp3                                 26 new
cypress/e2e/easterEgg.cy.ts, notepad.cy.ts          new
cypress/e2e/startMenu.cy.ts                         changed: the last two icons are no projects
docs/style-core.md, docs/backlog.md, README.md      updated
```

**Structure Decision**: the folders that exist, with two new features: `errors` and `notepad`.

## Order of Work

1. **Notepad**: window, icon on the desktop, Enter, the note.
2. **Pictures**: 32 Notepad icons and the red button, looked at next to the other icons of each style.
3. **Error windows**: messages, places, series, focus.
4. **Sounds**: files, the part in every style, playing.
5. **End-to-end tests**, each sabotaged.
6. **Finish**: documents, the whole suite once, one commit.

## Risks

| Risk                                                          | What is done about it                                                                                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The first sound comes too late, because it still has to load  | It loads as soon as the icon is pointed at or gets the focus. A sound that is more than 0.1 second late is left out     |
| Ten sounds over each other crackle                            | Every file has a limited peak, and a test adds up a whole series                                                        |
| Tests cannot hear                                             | They count the sounds that were started and check the file. Whether a sound fits its system is judged by the maintainer |
| Holding Enter closes the windows as soon as they are complete | Repeated presses of a key that is held down are ignored                                                                 |

## Complexity Tracking

No deviations.
