# Verification: DO NOT PRESS and Notepad

Date: 2026-12-24. Local, production build, test database.

## Checks

| Check                                      | Result                     |
| ------------------------------------------ | -------------------------- |
| Types, ESLint, Prettier                    | pass                       |
| Vitest, complete                           | 1082 of 1082 pass                 |
| Production build                           | pass                       |
| Cypress, complete, on the production build | 161 of 161 pass                |
| Lighthouse                                 | no score lower (see below)                     |
| CI pipeline                                | see the last commit on `Development`; before this spec run 51661473659 (202757c) was green |

The first complete Vitest run had one failure: `StartMenu.test.tsx` expected every icon of a style in the menu, and Notepad
is on the desktop only (FR-020). The test was changed, not the menu. The files that only read ran side by side after one
reset, with a temporary support file without the reset; the files that write ran one after another.

## Sabotage

Two builds with faults on purpose; all undone, and the new files checked with a checksum.

| Test                                             | Broken on purpose                                              | Failure                                    |
| ------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------ |
| Easter egg: ten windows, others left alone       | A: half a step down                                            | step of 14 instead of 28                   |
| Easter egg: only the keyboard                    | A: no Enter on icons. B: no focus on the next OK after closing | no error window; nothing has the focus     |
| Easter egg: sound of the style with every window | A: Amiga with the sound of Windows 95                          | `win95.mp3` asked instead of `amiga.mp3`   |
| Easter egg: no sound                             | B: a missing sound is an error                                 | uncaught error "no sound"                  |
| Easter egg: never more than ten                  | B: a new series may start during a series                      | 11 windows opened                          |
| Easter egg: messages of the kind of system       | A: always those of Linux                                       | 0 messages about Windows                   |
| Easter egg: every style                          | A: GEOS without a Notepad picture                              | picture of `geos notepad` is empty         |
| Notepad: type at once                            | B: the field gets no focus                                     | field not focused                          |
| Notepad: only the keyboard                       | A: no Enter on icons                                           | no Notepad window                          |
| Notepad: one window                              | A: every double-click opens another one                        | 2 windows                                  |
| Notepad: keeps the text                          | A: spaces at the start and end removed                         | text without the spaces                    |
| Notepad: longest text                            | A: one character cut off                                       | not the same text                          |
| Notepad: sends nothing                           | A: the text in a header of a request                           | that request is found                      |
| Notepad: no storing allowed                      | A: the refusal is not caught                                   | uncaught error "Storing is not allowed"    |
| Notepad: every style                             | A: the field fills half the window                             | 159 px high instead of at least 287        |
| Desktop: open a project with Enter               | A: no Enter on icons                                           | no project window                          |
| Start menu: icons on the desktop                 | A: Notepad and DO NOT PRESS swapped                            | other order                                |

## Lighthouse before and after

Median of three runs: performance / accessibility / best practices / SEO.

| Page     | Before, local        | After, local |
| -------- | -------------------- | ------------ |
| `/`      | 98 / 100 / 96 / 100  | 98 / 100 / 96 / 100 |
| `/login` | 100 / 100 / 100 / 66 | 100 / 100 / 100 / 66 |
| `/admin` | 100 / 96 / 100 / 69  | 100 / 96 / 100 / 69 |

## Sounds

Measured per file, before and after saving: all 26 are equally loud (the loudest 200 ms at -20 LUFS), at most 1.12 seconds and
at most 10 KB. Ten over each other, 170 ms apart, stay at or below 0.6 of the maximum, so nothing is distorted. The
end-to-end test measured every sound within 100 ms of its window, in five styles.

**Not checked**: whether the sounds remind people of the systems (SC-003). A computer cannot hear that; the maintainer judges
it by ear.

## Styles looked at

Notepad with text and all ten error windows at 1280 × 720. In all 32 styles the windows are complete, the texts are readable,
OK is the default button with the focus, and both new icons fit the style: `Win1`, `Win31`, `Win95`, `Win98`, `Win2000`, `WinXP`,
`WinVista`, `Win7`, `Win8`, `Win10`, `Win11`, `macSystem1`, `classicMac`, `macOSX`, `macLeopard`, `macYosemite`, `macBigSur`,
`ubuntu804`, `ubuntu2404`, `fedora`, `kubuntu`, `linuxMint`, `amiga`, `atariTos`, `geos`, `riscOs`, `irix`, `nextStep`, `os2Warp`,
`beOs`, `solarisCde`, `chromeOs`.

In some styles the red button is blue or dark while its icon is selected: that is how those styles show every selected icon.

## Quickstart

Steps 1 to 8 are all covered by the end-to-end and component tests above, except hearing the sounds (steps 3 and 6).
