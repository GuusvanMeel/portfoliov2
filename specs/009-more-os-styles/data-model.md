# Data model: More styles of real operating systems

## Style (`ThemeDefinition`), what is new

| Field           | Type                                             | Rule                                         |
| --------------- | ------------------------------------------------ | -------------------------------------------- |
| `system.name`   | text (exists)                                    | The full name with its version; unique       |
| `system.family` | `"windows"` \| `"macintosh"` \| `"linux"` \| `"other"` | Exactly one                              |
| `system.year`   | number                                           | The year in which this version came out      |

## Group (derived, not stored)

`themeGroups` gives the four families in a fixed order, each with its styles ordered by year. Every name of
`themeNames` is in exactly one group.

## Saved choice

The `theme` cookie is not changed. The five present names stay; 27 names are added.
