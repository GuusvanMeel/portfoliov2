# Research: Apps in the Start Menu

The code was read on `Development` (24c0abc). Facts about GitHub and Supabase come from their official
documentation, read on 2026-12-24.

## R1 — One window per app

- **Decision**: The rule lives in the reducer: `open` for a menu app that already has a window does the
  same as `focus` on that window.
- **Rationale**: `focus` already restores a minimized window, brings it to the front and keeps its
  position (spec 004). In the reducer the rule also holds for quick clicks and before the window is
  drawn, because each action sees the result of the previous one.
- **Alternatives considered**: checking in `useWindowManager` or `Desktop` (two quick clicks could both
  see "not open"); fixed ids per app (a window that is closed and opened again could not be told apart
  from the old one, and today's ids are unique per window).

## R2 — Startup windows

- **Decision**: Both windows are in the reducer's starting state. The theme switcher is first in the
  list, has the higher z-index and is active.
- **Rationale**: No effect or timer, so there is no moment with one window. The first place in the list
  also makes the theme switcher the first one for the Tab key and in the taskbar.
- `Contact-startup` keeps its id, because many tests use it.

## R3 — Starting places

- **Finding**: Windows are drawn at least 280 px wide (`minWidth` in `DraggableWindow`), while the theme
  switcher says 150 and About me 250. Today's starting place uses the width from the definition. With
  that, About me next to Contact would overlap it by 10 px at 1280 px.
- **Finding**: With today's place for the theme switcher (a quarter of the width: 320–600 at 1280 px),
  About me (580–860) would overlap it.
- **Decision**: Theme switcher at 20% of the width, About me 420 px and Contact 40 px from the right,
  all with the drawn width. At 1280 px this leaves 44 px and 20 px between the windows, and 146 px
  between the 110 px wide project icons and the theme switcher. Wider browsers leave more room.
- **Rationale**: Starting places become data per app instead of a growing list of names.
- **Alternatives considered**: centring the theme switcher (no room left for About me at 1280 px);
  cascading windows (rejected in the clarification).

## R4 — Icon sources

Every file below was looked at on its page and measured on 2026-12-24. All have a transparent
background. Nothing has been downloaded yet.

- **Decision**: One source per theme. The two Windows logos stay; 13 files are new or replaced.

| Icon           | Win98 (32 × 32)         | WinXP (48 × 48)            | classicMac (32 × 32)                       |
| -------------- | ----------------------- | -------------------------- | ------------------------------------------ |
| GuusOS button  | existing                | existing                   | P `applications/Apple-2.png`               |
| Theme switcher | `themes-3.png`          | `display_properties-2.png` | A `control-panels/appearance-manager/app.png` |
| About me       | `user_card.png`         | `notepad-2.png`            | A `system/security/id.png` (32 × 21)       |
| Contact        | `envelope_closed-0.png` | `hmmapi_1-1.png`           | P `unclassified/E/Envelope-3.png`          |
| Admin login    | `keys-3.png`            | `users_key_2-2.png`        | A `system/security/key.png`                |

- **Windows source**: <https://windowsicons.alexmeub.com>, folders `icons/win98/png/` and
  `icons/winxp/png/`. The address credited in the README now redirects there. The site refuses
  scripts, so the files are saved in a browser. The numbers in the names matter: other numbers are
  other sizes or fewer colours.
- **Mac source**: <https://github.com/robbiebyrd/classicy>. A is `assets/img/icons/`, P is
  `packages/appearance/platinum/resources/app-icons/`. The README credits the commit that was used.
- **Replaced on purpose**: `Win98/Login.png` is 48 px, which does not scale to 32 px with whole pixels.
  `WinXP/Login.png` is a 230 KB ICO file with the wrong extension.
- `id.png` gets transparent space above and below, so it becomes 32 × 32 without stretching.
- **Limits of what is known**: the Mac collection does not record where each file came from. The Apple
  logo was found on a shareware CD and the envelope has no recorded origin, so they look original but
  that is not proven. Fallbacks: A `system/macos.png` (Finder) and P `other/WDIC/Mail-2.png`.
- The licences of these collections cannot cover artwork of Microsoft and Apple. The README names the
  source and the owner.
- **Alternatives considered**: `holylance98/WinXpIcons` and `softwarehistorysociety/XPIcons` (enlarged or
  redrawn), `bearz314/MacOS9-icons` (numbered and enlarged, nothing fitting in a sample),
  `thomasareed/Classic-Mac-icons` (re-creations).

## R5 — Showing icons sharply

- **Decision**: One file per icon, shown without the image optimizer at 32 × 32 px everywhere: in the menu,
  the taskbar entries and the GuusOS button. Win98 and classicMac get
  `[image-rendering:pixelated]` as theme data, WinXP keeps smooth scaling.
- **Rationale**: The optimizer re-encodes small pixel art as a compressed photo format, which blurs it,
  and saves nothing on files of about 1 KB. The Win98 and Mac files are drawn at
  32 px, so every pixel stays whole. On screens with double density the pixels are doubled instead of blurred.
- The taskbar entry shows pictures at 24 px and the GuusOS button at 16 px today, which cannot be sharp
  for a 32 px pixel icon. Both become 32 px and still fit in their height of 44 px. Project pictures get the same size.
- **Alternatives considered**: several sizes per icon (15 icons become 30 or 45 files); SVG (the
  originals are pixel images).

## R6 — Keyboard focus and the menu

- **Finding**: The menu is before the GuusOS button in the page. From the button, Tab skips the menu and
  goes to the taskbar entries; only Shift+Tab reaches the menu.
- **Decision**: Put the menu after the button in the page; its drawn place does not change. A new hook
  `useStartMenu` holds the open state, the press outside, Escape and the return of the focus. The menu
  moves out of `Taskbar` into its own `StartMenu` component (constitution IV).
- **Rationale**: `useEscapeKey` and `useClickOutside` already exist. Moving the focus in the hook, and
  only for a choice or Escape, leaves the focus alone when a visitor clicks somewhere else.
- **Alternatives considered**: a full ARIA menu with arrow keys (the spec keeps normal buttons and links);
  a native `popover` (closes on Escape by itself, but needs positioning and changes what tests check).

## R7 — Removing the debug theme

- **Decision**: Remove the name, definition and tests. No migration code.
- **Rationale**: Unknown values already fall back to WinXP on the server (`readPreference`), so there is
  no flash. An unknown value in the older browser storage is removed and ignored
  (`migrateLegacyTheme`). Both get a test with the value `debug`.
- The outline ghost stays covered by its tests in Win98 and classicMac.
- `DRAGGABLE_DEBUG` in `vitest.config.ts` belongs to a library and stays.

## R8 — Tests

- **Decision**: A new `startMenu.cy.ts` for the menu, startup, icons and starting places. The shared
  `openApp` helper opens apps through the menu, so existing tests keep their steps.
- Cypress 15.18 has `cy.press` with Tab, Enter, Space and Escape, which sends real key presses. The
  keyboard scenario therefore runs end to end as well as in a component test.
- A node test reads the icon files: every theme has all five, they are real PNG files, at least 32 px
  (exactly 32 × 32 in Win98 and classicMac), at most 30 KB and all different. This would have found today's `WinXP/Login.png`, which is an ICO
  file of 15 pictures with the wrong extension.
- The end-to-end test checks that every icon is really drawn (`naturalWidth` above 0) in each theme.

## R9 — Daily call

- **Decision**: A separate GitHub Actions workflow with `schedule` and `workflow_dispatch`, running a
  Node script without dependencies. Details in the [contract](./contracts/daily-call.md).
- **Rationale**:
  - The maintainer chose GitHub Actions. The secrets for both databases already exist there.
  - Node 22 has `fetch` and runs TypeScript directly, as the other scripts in `scripts/` do, so
    `npm ci` is not needed and a broken package cannot stop the call.
  - The script uses the public (anon) key, which can only read visible projects.
- **Facts that shape it**:
  - Supabase pauses a free project with low activity over 7 days and says that typically "a few user
    requests" a day are enough. It gives no exact number, so 5 reads is a safe guess, not a guarantee.
  - GitHub runs schedules only from the default branch (`master`), and may delay or drop them, mostly
    at the start of an hour. Hence 04:23 UTC.
  - GitHub notifies the user who last changed the schedule in the workflow file.
  - In a public repository the schedule is turned off after 60 days without repository activity. It is
    turned on again on the Actions page, or by a commit that changes the schedule.
- **Alternatives considered**: Vercel Cron (keeps running without repository activity, but the
  maintainer chose GitHub); `@supabase/supabase-js` in the script (needs `npm ci`); a step in the
  existing pipeline (would mix with CI, which FR-022 forbids); a commit by the workflow itself to stay
  active (adds noise to the history and needs write permission).
