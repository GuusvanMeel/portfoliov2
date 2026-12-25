# Contract: Icons and Windows

What tests and visitors can rely on.

| Element                                          | Attributes                                                                                     |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Icon of Notepad                                  | `data-cy="desktop-icon"`, `data-icon-id="notepad"`, name `Notepad.exe`                         |
| Icon of the easter egg                           | `data-cy="desktop-icon"`, `data-icon-id="do-not-press"`, name `DO NOT PRESS.exe`               |
| Window of Notepad                                | `data-window-type="notepad"`, with `data-cy="notepad-text"`, a `textarea` with the name "Text" |
| Error window                                     | `data-window-type="error"`, with `data-cy="error-message"` and `data-cy="error-ok"`            |

**Order of the icons**: projects, Notepad, DO NOT PRESS.

**Desktop icon**: click or Space selects; double-click or Enter opens.

**Error window**: no minimize button, no icon in its title bar, no entry in the bar. OK is described by the message, so a screen
reader reads it with the button.

**Sound**: requested from `/sounds/<name>.mp3` only after the icon of the easter egg is pointed at, focused or opened.
