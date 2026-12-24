# Review checklist: style core and five styles

For the maintainer. Tick what is good and write next to a line what is not.

**Start the site** with the test database: `npm run dev:test`, then open <http://localhost:3000>.

**(eye)** means: no measured source, the colours or shapes were matched by eye. Look at those most critically.

## 1. Every style

Go through this once for each style. The theme switcher is open at startup.

- [ ] The window in front looks different from the window behind it (click between Theme switcher and Contact)
- [ ] The start menu opens with the right look, and its icons fit the system
- [ ] A project window: tags, link, picture controls, description and time look like they belong to the system
- [ ] The Contact form: fields, the Send button and the scrollbar (type many lines in the message)
- [ ] Dragging a window looks right, and the buttons on the title bar do not start a drag
- [ ] A chosen desktop icon is clearly chosen, and its name is easy to read
- [ ] With only Tab, Enter and Escape you always see where you are
- [ ] The bar is large enough now: 40 px in Windows, 36 px on the Macs
- [ ] Icons and windows stay in place when you switch between Windows and Mac
- [ ] The symbols are in the middle of the title buttons
- [ ] The theme switcher: tiles with logo and full name, the chosen one stands out

## 2. Windows 98 (redone)

- [ ] Grey windows with a double bevel; title bar from dark to lighter blue, grey when inactive
- [ ] Small title buttons with pixel symbols; maximize is greyed, because windows have a fixed size
- [ ] Start menu with the vertical GuusOS banner
- [ ] The entry of the window in front looks pressed in and is bold
- [ ] Dotted scrollbar track, and only an outline while dragging
- [ ] The MS Sans Serif lookalike font is sharp
- [ ] The four new icons: Theme switcher, About me, Contact and Admin login **(eye)**

## 3. Windows XP (redone)

- [ ] Blue windows with round top corners, glossy buttons and a red close button
- [ ] Green Start button with a slanted label **(eye)**
- [ ] Blue bar with a lighter tray **(eye)**
- [ ] Menu with a blue header and an orange line **(eye)**
- [ ] The start logo: your 600 × 600 picture was replaced by a 64 × 64 one with a transparent background
- [ ] Icon names on the photo are readable: they only have a shadow, and no test measures them
- [ ] The four new icons: Theme switcher, About me, Contact and Admin login **(eye)**

## 4. Classic Mac OS (redone)

- [ ] The bar is at the top, with the menu under the logo; windows and icons start below it
- [ ] Striped title bar with the title in the middle; the stripes disappear when inactive
- [ ] Close box on the left, collapse box on the right
- [ ] Send has the thick black ring of a default button
- [ ] Chicago font in menus and titles
- [ ] The four new icons: Theme switcher, About me, Contact and Admin login **(eye)**

## 5. Windows 7 (new)

- [ ] Glass windows with round corners; the glass is not see-through **(eye)**
- [ ] Title buttons hang from the top edge, with a wide red close button **(eye)**
- [ ] Dark 40 px bar with a round start button without text **(eye)**
- [ ] The six icons and the wallpaper, all drawn for this project **(eye)**
- [ ] The dark background behind icon names

## 6. Mac OS X (new)

- [ ] Pinstripes, gel buttons and blue scrollbars **(eye)**
- [ ] Red, yellow and grey buttons on the left; symbols only appear under the pointer **(eye)**
- [ ] The six icons and the wallpaper, all drawn for this project **(eye)**
- [ ] The dark background behind icon names

## 7. The core document

[docs/style-core.md](../../../docs/style-core.md)

- [ ] The rules at the top are rules you agree with
- [ ] No bar, button, icon or symbol of the site is missing from the tables
- [ ] The descriptions are clear enough to make a style without asking anything
- [ ] The eleven sections of parts are in an order that works for you
- [ ] The reference sheets mention what you find typical of each system, and "Different on purpose" is acceptable

## 8. Changes you might not expect

- [ ] Project window: one frame and one heading around the description, instead of two
- [ ] A project without a picture gets the program icon of the style, instead of `▣`
- [ ] Title bars and bar entries show a small icon
- [ ] The picture controls use symbols that belong to the style, instead of one set of icons for all
- [ ] Windows stay inside the screen when another style has a larger bar
- [ ] Old window styles that nothing used were removed from `app/globals.css`
- [ ] README (theme section, credits) and `docs/backlog.md` were updated
- [ ] Fonts with their licences are in `public/fonts/`: MS Sans Serif (CC BY-SA 3.0) and ChicagoFLF (public domain)

## 9. Tests

- [ ] `cypress/e2e/styles.cy.ts` checks the right things: active window, arrangement, symbols, readable texts, readable icon names
- [ ] The results and the sabotage of each check in [verification.md](../verification.md) convince you

## 10. Known and not done

- With the layout "block", a project is a little taller than its window, so there is a scrollbar
- Not checked: Firefox, Safari, a screen reader, a complete round with only the keyboard, Lighthouse
- The CI pipeline has not run on this branch; it needs a pull request

## Questions for the style core

Each answer becomes a rule or a line in a reference sheet.

1. **Size**: keep the original pixel sizes, or make everything larger, for example 125%?
   _Now: original. On a large screen that is small._
   **Answer**: keep the original sizes, only the bar is larger. _Done: rule 9._
2. **Readable or faithful**: when an original colour is hard to read, which one wins?
   _Now: readable, so some blues and greys are darker than the original._
   **Answer**: readable. _Done: rule 6._
3. **Original icons**: rule 8 only allows material that is our own or has a licence, but the older icons of
   Windows 98, XP and classic Mac OS are the originals. Keep them as an exception, or redraw them?
   _Now: kept, and named in the README. The document does not mention the exception. The XP wallpaper needs the same answer; its source is not recorded._
   **Answer**: redraw the icons; logos and wallpapers are fine for now. _Done: 12 icons drawn, the exceptions are in rule 8._
4. **Mac OS X Dock**: should open windows be in a Dock at the bottom?
   _Now: in the menu bar, as in every style. A Dock is a new part, so components have to change._
   **Answer**: not decided. _Nothing changed: open windows stay in the menu bar._
5. **Icon names in Windows XP**: the same dark background as Windows 7 and Mac OS X, or only the shadow?
   _Now: only the shadow, as in the original._
   **Answer**: only the shadow. _Done: the exception is in rule 6._
6. **Names of the styles**: visitors see `Win98`, `classicMac` and `macOSX`. Show "Windows 98", "Mac OS 8" and "Mac OS X"?
   _Now: the technical names. A readable name would be a new part in the document._
   **Answer**: full names. _Done: `system.name`._
