# Research: Project Layouts and Pictures

The code was read on `Development` (95d548b). Everything marked "measured" was tried on 2026-12-24 in
Chromium 149, Firefox 151 and WebKit 26.5 (the engine of Safari), unless it says otherwise.

## R1 — Stopping and starting a GIF

- **Measured**: a page that copies a playing GIF to a canvas always gets its **first** image, in all three
  browsers, whatever is on the screen at that moment. `createImageBitmap` does the same in Chromium and
  Firefox.
- **Measured**: showing a GIF again with the same address continues somewhere in the middle. A new object URL
  made from the downloaded file starts at the beginning.
- **Measured**: both also hold for a GIF that Cloudinary converted to a moving WebP file.
- **Decision**: a GIF is downloaded once with `fetch` as a blob. Playing shows an `<img>` with a new object URL.
  Stopped, and with less motion before the first play, shows a `<canvas>` with the first image.
- **Rationale**: one way that works in every browser, without a library. The still needs no second file, also
  for pictures outside Cloudinary.
- The `fetch` needs permission from the other site. Cloudinary and Supabase storage both answer with
  `Access-Control-Allow-Origin: *` (checked). A failed `fetch` counts as a broken picture.
- **Alternatives considered**: freezing in place. That was the first choice in the clarification, but it needs
  our own player: the built-in `ImageDecoder` is missing in WebKit, and a library (`omggif`) adds a
  dependency and a player to maintain. The maintainer chose the first image after seeing this. Cloudinary's
  `pg_1` gives a first image too, but not for other addresses.

## R2 — Where the layout and the pictures are stored

- **Decision**: two new columns in `projects`: `layout` (text, one of three values) and `pictures` (a JSON list
  of `{ url, description }` in display order).
- **Rationale**: a project and its pictures are saved in one statement, so a save is always complete or
  nothing (FR-020). The access rules of the project also cover its pictures (FR-024). The order is the order
  of the list. The old version ignores the new columns, because it reads with `select("*")` and only writes
  its own columns.
- **Alternatives considered**: a table `project_pictures` (needs its own access rules, a database function to
  save everything at once, and a position column to keep in order; useful only when pictures are shared or
  searched, which nothing asks for); reusing `imagesrc` for several addresses (breaks the old version).

## R3 — Going back and forth between versions

- **Decision**: the change only adds. The new version keeps writing the cover to `imagesrc`, or an empty text
  when there are no pictures.
- The fill step only touches projects with an empty list **and** a filled `imagesrc`. In the new version an
  empty list always has an empty `imagesrc`, so running it again never brings back removed pictures.
- A check lists projects whose `layout` or first picture is not as expected. It must return no rows before the
  release, and again before a new release after going back to the old version.
- `row.pictures ?? []` and `row.layout ?? "landscape"` in the mapper, like `row.tags ?? []` today. A preview of
  `Development` that runs on a database without the change then shows projects without pictures instead of
  an error page. It is not a reason to change the release order.

## R4 — Which addresses are allowed

- **Decision**: `config/pictureHosts.ts` holds the list: `res.cloudinary.com` and the host of the connected
  Supabase project. `next.config.ts` and the address check both read it (FR-023).
- **Measured** (Next.js 16.2.9, Node 22.19): `next.config.ts` can import a TypeScript file with a relative path
  when Next.js runs from the project folder, as all scripts do. The `@/` alias is avoided there.
- The check asks for `https`, an exact host, no port and no user name in the address. It runs in the form for the
  messages, and again in the server action. A refusal on the server is an error, because the form has already
  shown the messages; only a call without the form gets there.
- In the project window an address that is not allowed is treated as a broken picture. Pictures there skip the
  image optimizer (R5), so its own list would not stop them.

## R5 — Showing a picture completely and at its real size

- **Measured** (Chromium): with the sizes that `next/image` offers the browser, a 100 px wide picture reports
  a width of 83 px. The browser then does not know the real size, and small pictures come out wrong.
- **Decision**: `next/image` with `unoptimized` and `fill`, and `object-fit: scale-down`: complete, never
  larger than its real size, in the middle. Cloudinary already makes the picture smaller and lighter
  (`f_auto,q_auto,w_1000,c_limit`, as today). Supabase pictures are loaded as they are.
- GIFs on Cloudinary get `f_webp,fl_awebp,q_auto,w_1000,c_limit`: a moving WebP file. Measured on two sample
  GIFs: 6.6 MB became 1.0 MB, and 1.6 MB became 0.3 MB. The format is named because a `fetch` does not
  tell Cloudinary which formats the browser knows, as an `<img>` does.

## R6 — Loading one picture ahead

- **Decision**: the carousel puts the current picture in the page, and the next one hidden as soon as the
  current one is loaded or has failed. Nothing else is in the page.
- **Measured** (Chromium): a hidden picture is loaded with `loading="eager"`, and not with `loading="lazy"`,
  the default of `next/image`. So `eager` is needed.
- The hidden picture keeps its state when it becomes current, so it appears at once, also when it had failed.
  A hidden GIF is only downloaded; it starts playing when it is shown.

## R7 — Remembering the current picture

- **Finding**: minimized windows are taken out of the page, so anything a project window remembers itself is
  lost.
- **Decision**: the number of the current picture is part of the window state, next to its position. The
  project content gets it as a value with a function to change it, and knows nothing about windows
  (constitution I).
- **Alternatives considered**: keeping minimized windows in the page but hidden (GIFs and forms would go on in
  the background, and existing tests check that the window is gone).

## R8 — The admin form

- **Measured**: after a failed save the title in today's form is empty. React clears the fields of a form that
  uses `action`. FR-020 is therefore a real fix, not only a rule for the new list.
- **Decision**: a hook `useProjectForm` holds the whole draft, the messages and whether something changed. The form
  uses `onSubmit`, and every field shows the draft.
- Escape moves from the two parents into the dialog, so there is one place that asks before discarding. It
  asks with the browser's `confirm`, as deleting a project does.
- Each picture in the draft gets a key of its own, so the focus and the preview move along with it. A move button
  that has reached the end is disabled; the focus then goes to the other move button of the same picture.

## R9 — Look of the controls

- **Decision**: the buttons use `controls.button`, which every theme already has. One new field,
  `project.pictureBar`, styles the bar around them with the position. A missing field fails the type check.
- The bar always has the same height and three fixed places: previous and next with the position, and the
  play/stop button. A picture that is not a GIF leaves that place empty, so nothing moves (FR-008).
- The signs come from `lucide-react`, which is already used.

## R10 — Tests

- **Decision**: a new `projectPictures.cy.ts` for visitors and `adminPictures.cy.ts` for the admin. Picture requests
  are answered from small fixtures, so tests do not depend on Cloudinary and can count what is loaded.
- The GIF fixture has four frames of one colour each. A test can then see that a stopped GIF shows the first
  one. Less motion is simulated by replacing `matchMedia` before the page loads.
- The seed uses real addresses, because Lighthouse and manual checks load them: the existing screenshot in its own
  shape, tall and small through Cloudinary, and a small sample GIF from Cloudinary's demo account.
