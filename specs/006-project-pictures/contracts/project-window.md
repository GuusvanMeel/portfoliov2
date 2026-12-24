# Contract: Project Window

## `config/pictureHosts.ts`

```ts
function pictureHosts(): readonly string[]; // Cloudinary and the connected Supabase project
```

The only place with this list. Read by `next.config.ts` (relative import) and by the address check.

## `features/images/`

```ts
// pictureAddress.ts
type PictureProblem = "empty" | "invalid" | "notAllowed";
function findPictureProblem(url: string): PictureProblem | null;
function isGif(url: string): boolean; // path ends in .gif, any case; ignores ? and #

// imageUrls.ts, next to the existing sizes
projectImage.windowGif(url: string): string; // Cloudinary: moving WebP; other addresses unchanged

// useGif.ts
function useGif(url: string, playing: boolean): {
  status: "loading" | "ready" | "failed";
  /** A new object URL for every start, so the GIF begins at its first image. */
  playUrl: string | null;
  /** Source for the still, drawn on a canvas. */
  still: HTMLImageElement | null;
};
```

- `useGif` cancels its download and releases its object URLs when the picture leaves the page.
- `hooks/useReducedMotion.ts` follows the system setting. A change counts from the next time a GIF is shown.

## `components/ProjectPicture/`

| Prop        | Meaning                                                              |
| ----------- | -------------------------------------------------------------------- |
| `url`       | address as saved                                                     |
| `label`     | text for screen readers                                              |
| `active`    | false while the picture is only loaded ahead: hidden and not playing |
| `playing`   | only used for a GIF                                                  |
| `onSettled` | called once with `ready` or `failed`                                 |

- Two parts: a still picture and a GIF. Both fill the picture area with `object-fit: scale-down`.
- Failed or not allowed: the message `messages.apps.project.pictureFailed` instead of the picture.

## `components/PictureCarousel/`

| Prop            | Meaning                                     |
| --------------- | ------------------------------------------- |
| `title`         | project title, for the names                |
| `pictures`      | at least one                                |
| `layout`        | decides the shape of the picture area       |
| `index`         | current picture                             |
| `onIndexChange` | called with the next index, already wrapped |

- The carousel decides whether a GIF plays: yes when it becomes current, no with less motion, and after that the
  play/stop button. That button is only there when the current picture is a GIF that is ready.
- One still picture: only the picture area. One GIF: the bar with only the play/stop button. Several: the full bar.
- In the page: the current picture, and the next one hidden once the current one has settled. Never more.
- Left and Right work when the focus is on previous or next, and only there. Tab order: previous, next,
  play/stop.
- The picture area keeps the shapes of today: 16:9, 1:1 and 9:16 (at most 520 px high).

| Element        | Text for screen readers                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| group          | "Pictures of {title}"                                                                                              |
| buttons        | "Previous picture", "Next picture", "Play GIF", "Stop GIF"                                                         |
| picture        | description; without one "{title}, picture 2 of 5"; one picture: "{title}"                                         |
| after a change | "Picture 2 of 5: {description}", or the text of the picture when it has none; for a failed one the message follows |

## `components/apps/ProjectApp/`

`ProjectApp` gets `project`, `pictureIndex` and `onPictureChange`. It chooses the layout from the project and
leaves out the picture column when there are no pictures. It knows nothing about windows.

## `features/windows/`

- `AppDefinition.render(window, actions)` with `actions: { showPicture: (index: number) => void }`.
- `useWindowManager` gets `showPicture(id, index)`; see the
  [rules](../data-model.md#windowstate-one-field-added).

## Theme

`project.pictureBar: string` in every theme definition. The buttons use the existing `controls.button`.
The text and symbols have a contrast of at least 4.5:1 with every colour of the background behind them (FR-012).

## Page markers for tests

| Selector                                                                                                             | Meaning                                          |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `[data-cy="project"][data-layout="…"]`                                                                               | content of a project window with its layout      |
| `[data-cy="picture-area"]`                                                                                           | space for the picture                            |
| `[data-cy="picture"][data-status="…"]`                                                                               | a picture: `loading`, `ready` or `failed`        |
| `[data-cy="picture"][data-active="true"]`                                                                            | the current one; `false` is the one loaded ahead |
| `[data-cy="picture"][data-playing="…"]`                                                                              | only on GIFs: `true` or `false`                  |
| `[data-cy="picture-previous"]`, `[data-cy="picture-next"]`, `[data-cy="picture-position"]`, `[data-cy="gif-toggle"]` | the controls                                     |
