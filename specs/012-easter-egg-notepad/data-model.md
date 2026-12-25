# Data Model: DO NOT PRESS and Notepad

No database change.

## Window (existing)

| Field      | Change                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| `type`     | + `notepad`, one window at most; + `error`, at most ten                       |
| `position` | an error window has one from the start; other windows after they were shown   |
| `message`  | new: title and text of an error window                                        |

**Rules**

- Closing the active error window makes the error window in front of the others active. Without one, no window is active, as before.
- Closing all error windows at once (for a new series) changes no other window.

## Series

| Field      | Meaning                               |
| ---------- | ------------------------------------- |
| `messages` | ten different messages, chosen at the start |
| `shown`    | how many have been opened, 1 to 10    |

States: none → running (`shown` below 10) → complete (10). Opening the icon while it is running does nothing; when it is
complete, a new series takes its place.

## Error message

`title` and `body`. In `content/en.ts`: 22 general ones and one list per kind (six each for Windows, Mac and Linux, none for
Various). No title and text occur twice.

## Note

One text of at most 100,000 characters, in `localStorage` under `notepad`. No entry when it is empty.

## Style (existing)

| Part                  | Meaning                                                    |
| --------------------- | ---------------------------------------------------------- |
| `icons.files.notepad` | the picture on the desktop, in the title bar and in the bar |
| `sounds.error`        | the address of the error sound                             |
