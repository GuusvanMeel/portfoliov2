# Research: More styles of real operating systems

## R1. Where do the colours and arrangements come from?

- **Decision**: Read the pixels of real screenshots for the systems until 2002: the
  [GUIdebook gallery](https://guidebookgallery.org/screenshots/) has them unscaled. For newer systems use the published
  values: [Fluent](https://learn.microsoft.com/windows/apps/design/),
  [libadwaita](https://gnome.pages.gitlab.gnome.org/libadwaita/doc/1.2/named-colors.html),
  [Breeze](https://bugs.kde.org/show_bug.cgi?id=433126), and match the rest by eye.
- **Rationale**: Measured pixels are better than memory. The pictures are only looked at, not copied.
- **Alternatives**: Ready-made CSS copies of old systems: only a few exist, and they are copies too.

| System                 | Colours read from the picture, most used first                         |
| ---------------------- | ---------------------------------------------------------------------- |
| Windows 1.01           | `#ffffff` `#ffff55` `#000000` `#55ff55` `#5555ff` `#ff5555` `#55ffff` |
| Windows 3.1            | `#ffffff` `#c0c0c0` `#000000` `#000080` `#808080`                     |
| Windows 2000           | `#d4d0c8` `#ffffff` `#3a6ea5` `#0a246a` `#808080` `#404040`           |
| Macintosh System 1.1   | `#ffffff` `#000000`                                                    |
| Amiga Workbench 1.0    | `#0050a0` `#f0f0f0` `#000020` `#f08000`                               |
| BeOS R5                | `#336698` `#d8d8d8` `#a8a8a8` `#e8e8e8` `#989898` `#ffcb00`           |
| Solaris 9 (CDE 1.5)    | `#aeb2c3` `#574c8f` `#9397a5` `#63639c` `#5d6069` `#dcdee5` `#b24d7a` |
| GEOS 2 (C64)           | `#efe9e7` `#575753` `#4f44d8`                                          |
| IRIX 5.3               | `#4c719e` `#c1c1c1` `#cccccc` `#808080` `#999999` `#424242`           |
| OPENSTEP 4.2           | `#aaaaaa` `#555577` `#000000` `#555555` `#ffffff`                     |
| OS/2 Warp 4            | `#cfcfcf` `#ffffff` `#0000aa` `#828282` `#2800aa`                     |
| RISC OS 3.11           | `#777777` `#dddddd` `#bbbbbb` `#999999` `#eeeebb` `#004499` `#dd0000` |

NeXTSTEP 3.3 has no picture there; OPENSTEP 4.2, its successor, has the same look.

## R2. May the logos and wallpapers be used?

- **Decision**: Copy no files. Every icon, start mark and wallpaper is drawn for this project and only recalls the system.
- **Rationale**: Rule 8 of the style core. Names and marks stay trademarks of their owners; the credits say so.
- **Alternatives**: A G on every start button, as in Windows 7: 27 tiles would look the same.

## R3. How do systems without a bar, a menu or a minimize button fit?

- **Decision**: One bar on the side of the menu bar or of the open windows. A missing minimize button gets the symbol that
  comes closest (Amiga: the depth gadget, RISC OS: the back icon). The reference sheet names each of these.
- **Alternatives**: New parts per system (Dock, panel at the side): needs component changes and its own spec.

## R4. What does it cost a visitor who never changes the style?

- **Decision**: Keep all definitions in the client bundle and measure. Icons and wallpapers load only when shown, and the
  tiles outside the view load later.
- **Rationale**: Choosing stays instant and the switcher needs the name and logo of every style anyway. Class names
  compress well.
- **Alternatives**: Load a definition when it is chosen: a delay at every click and a second way to render. Only when the
  measurement shows a problem.

## R5. Letters

- **Decision**: No new files; `font-family` lists the original first and lookalikes after it. Windows visitors have Segoe
  UI, Mac visitors Helvetica Neue, Linux visitors Ubuntu, Cantarell or Noto Sans. Systems with bitmap letters use
  MS Sans Serif, ChicagoFLF (both present) or a monospaced letter.
- **Alternatives**: Ship Ubuntu, Noto Sans, Cantarell and Topaz: five more downloads; can be added per style later.
