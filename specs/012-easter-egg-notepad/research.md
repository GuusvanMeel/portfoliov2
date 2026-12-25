# Research: DO NOT PRESS and Notepad

## R1 — Error windows in the window manager

- **Decision**: Error windows are normal windows of a new type `error`, opened with a message and a place. The bar leaves this type out.
- **Rationale**: Order, dragging, limits and looks already work. Only what is different is new.
- **Alternatives considered**: a layer of its own above the windows: error windows could not go behind other windows, and dragging would exist twice.

## R2 — Timing

- **Decision**: one window every 170 ms, so the tenth comes after 1.53 seconds. A sound lasts at most 1.2 seconds, so it is quiet after 2.73.
- **Rationale**: both limits of the spec (2 and 3 seconds) keep some room for slow computers.

## R3 — Places

- **Decision**: a step of 28 px to the right and down. The group of ten stands in the middle of the desktop. The limits of spec 004 do the rest in a small browser window.
- **Rationale**: 28 px shows most of each title bar (18 to 32 px high). At 1280 × 720 the group is 592 px wide and about 420 px high, in a desktop of 1280 × 640.

## R4 — Focus

- **Decision**: nothing moves during a series. When it is complete, the OK button of the window in front gets the focus, but only when the focus is still on the icon, in an error window or nowhere. After closing, the next error window becomes active and its OK button gets the focus; after the last one the icon does.
- **Rationale**: a visitor who already types somewhere else is not disturbed, and Enter closes the windows one by one.

## R5 — Opening icons with Enter

- **Decision**: Enter on any desktop icon opens it; Space keeps selecting it. Repeats of a key that is held down do nothing.
- **Rationale**: before this spec Enter only selected an icon, so projects could not be opened with a keyboard.

## R6 — Playing sounds

- **Decision**: Web Audio with small MP3 files. The file is loaded when the icon is pointed at, gets the focus or is opened. A sound that cannot start within 0.1 second after its window is left out. Every failure is silent.
- **Rationale**: ten sounds can overlap without delay, and nothing is loaded for visitors who leave the icon alone.
- **Alternatives considered**: `<audio>` elements, which start late and need one element for each overlap; sounds calculated in the page, which would put a recipe instead of a file in every style and cannot hold an original.

## R7 — Original sounds and licences

Checked on 2026-12-24 in the repositories of the makers.

| System         | Source                                                      | Licence                                                                   | Used                                                         |
| -------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Ubuntu 24.04   | [ubuntu/yaru](https://github.com/ubuntu/yaru), `sounds/`    | CC BY-SA 4.0, © 2018 Mads Rosendahl (`debian/copyright`)                  | **Yes**, `dialog-error.oga`, turned into MP3 and made quieter |
| Kubuntu 24.04  | [KDE oxygen-sounds](https://invent.kde.org/plasma/oxygen-sounds) | LGPL 3.0 or later: made for software, with duties that do not fit a sound | No                                                           |
| Fedora 40      | GNOME Settings, `panels/sound/sounds/`                      | nothing stated for the sounds; the program is GPL 2                       | No                                                           |
| Linux Mint 22  | mint-artwork                                                | nothing found for the sounds; the package is GPL                          | No                                                           |
| Windows, Mac   | —                                                           | belong to Microsoft and Apple                                             | No                                                           |

- **Decision**: one original, for Ubuntu 24.04. All others are made for this project from calculated tones, without samples.

## R8 — Which style has which sound

26 sounds. Styles share one only when the real systems sounded alike. The descriptions are from memory of the systems, not
measured; the maintainer judges the result by ear (SC-003).

| File         | Styles                        | Character                                                             |
| ------------ | ----------------------------- | --------------------------------------------------------------------- |
| `win1`       | Windows 1.0                   | the hard beep of the PC speaker                                       |
| `win31`      | Windows 3.1                   | one bright ding                                                       |
| `win95`      | Windows 95, 98 and 2000       | a short, full chord                                                   |
| `winXp`      | Windows XP                    | two soft low notes that fall                                          |
| `win7`       | Windows Vista and 7           | a glassy double tone                                                  |
| `win10`      | Windows 8 and 10              | two dry wooden notes                                                  |
| `win11`      | Windows 11                    | the same idea, softer and rounder                                     |
| `macSystem1` | System 1                      | a plain square beep                                                   |
| `classicMac` | Mac OS 8                      | a plucked, xylophone-like chord                                       |
| `macOsX`     | Mac OS X, Leopard, Yosemite   | a short funky low pluck                                               |
| `macBigSur`  | Big Sur                       | a round "boop"                                                        |
| `ubuntu804`  | Ubuntu 8.04                   | two wooden drums                                                      |
| `ubuntu2404` | Ubuntu 24.04                  | the original                                                          |
| `fedora`     | Fedora 40                     | a soft plucked string                                                 |
| `kubuntu`    | Kubuntu 24.04                 | three low piano-like notes                                            |
| `linuxMint`  | Linux Mint 22                 | a fresh, high double note                                             |
| `amiga`      | Amiga Workbench 1.0           | a rough low buzz. The real one only flashed the screen                |
| `atariTos`   | Atari TOS                     | the "ping" of its sound chip                                          |
| `geos`       | GEOS 2.0                      | a buzzing tone like that of the Commodore 64                          |
| `riscOs`     | RISC OS 3                     | a soft, hollow beep                                                   |
| `irix`       | IRIX 5.3                      | a metallic knock                                                      |
| `nextStep`   | NeXTSTEP 3.3                  | a low, dull "bonk"                                                    |
| `os2Warp`    | OS/2 Warp 4                   | two quick beeps, high and low                                         |
| `beOs`       | BeOS R5                       | a clean tone that slides down                                         |
| `solarisCde` | Solaris 9                     | the bell of a workstation                                             |
| `chromeOs`   | ChromeOS 117                  | two light, falling notes                                              |

## R9 — Keeping the note

- **Decision**: `localStorage`, saved at every change, with a copy in memory. An empty text removes the entry.
- **Rationale**: trivial, as the maintainer asked. The copy in memory keeps the text when the browser does not allow storing, and lets two tabs keep their own text during a visit.
- **Alternatives considered**: a cookie (sent to the server at every visit, against FR-024, and too small).

## R10 — Pictures

- **Decision**: 32 Notepad icons, drawn for this project in the size, colours and way of the other icons of each style. One red button of 96 × 96 px and one error symbol for all styles.
