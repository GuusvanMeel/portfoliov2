# Quickstart: DO NOT PRESS and Notepad

**Before**: `npm run build:test`, then `npm run start:test`, and open <http://localhost:3000> at 1280 × 720 with the sound on.

1. The last two icons on the desktop are `Notepad.exe` and `DO NOT PRESS.exe`. The GuusOS menu has no Notepad.
2. Double-click `Notepad.exe` and type at once. Minimize, bring back, close, open again, change the style, reload: the text is still there.
3. Double-click `DO NOT PRESS.exe`: ten windows within 2 seconds, each with a sound, all on the screen, with ten different messages. No new entries in the bar.
4. Press Enter ten times: they close from front to back, and the icon has the focus.
5. Open it again and close some windows with OK and some with the close button. Open it once more: there are ten again.
6. Repeat step 3 in Windows 95, Mac OS 8, macOS Big Sur, Ubuntu 24.04 and Amiga: other sounds. In Windows, Mac and Linux at least two messages are about that system.
7. Only the keyboard: Tab to a project and press Enter; it opens.
8. Block `/sounds/*` in the developer tools and repeat step 3: ten windows, no sound, no error.

**Tests**: `npx vitest run --browser.headless features/errors features/notepad`, and
`npx cypress run --spec "cypress/e2e/easterEgg.cy.ts,cypress/e2e/notepad.cy.ts"` against the server above.
