// Finding pictures in project windows, and answering picture requests from small fixtures, so tests
// do not depend on Cloudinary and can count what is loaded.
// Every edge of the still fixtures has its own colour. The GIF has four frames of one colour each:
// red, green, blue, yellow.

/** Matches direct requests and requests through the image optimizer of Next.js. */
const pictureRequest = /res\.cloudinary\.com/;

/** Project windows ask Cloudinary for this width; desktop icons and the admin panel do not. */
const windowPicture = /w_1000/;

const contentTypes = { png: "image/png", gif: "image/gif" };

function fixtureFor(url: string): `${string}.${keyof typeof contentTypes}` {
  if (/\.gif/i.test(url)) return "frames.gif"; // 320 × 180
  if (url.includes("h_600")) return "tall.png"; // 600 × 1200
  if (url.includes("w_96")) return "small.png"; // 96 × 64
  return "wide.png"; // 1600 × 900
}

/** Call before `cy.visit`. Requests from project windows get the alias `projectPictures`. */
export function servePictureFixtures() {
  cy.intercept(pictureRequest, (request) => {
    const url = decodeURIComponent(request.url);
    const fixture = fixtureFor(url);
    const extension = fixture.split(".")[1] as keyof typeof contentTypes;

    if (windowPicture.test(url)) request.alias = "projectPictures";
    request.reply({
      fixture: `pictures/${fixture},null`,
      headers: {
        "content-type": contentTypes[extension],
        "access-control-allow-origin": "*",
        "cache-control": "no-store",
      },
    });
  });
}

/** Lets every picture with this text in its address fail. Call after `servePictureFixtures`. */
export function failPictures(part: string) {
  cy.intercept(pictureRequest, (request) => {
    if (decodeURIComponent(request.url).includes(part)) request.reply({ statusCode: 404 });
  });
}

/** How many pictures the project windows have asked for since the test started. */
export const projectPictureCount = () =>
  cy.get("@projectPictures.all").then((requests) => (requests as unknown as unknown[]).length);

/** Visits a page as someone whose system asks for less motion. */
export function visitWithLessMotion(path = "/") {
  cy.visit(path, {
    onBeforeLoad(win) {
      const matchMedia = win.matchMedia.bind(win);
      const lessMotion = "(prefers-reduced-motion: reduce)";

      win.matchMedia = (query) =>
        query === lessMotion
          ? Object.assign(new win.EventTarget(), {
              matches: true,
              media: query,
              onchange: null,
              addListener: () => {},
              removeListener: () => {},
            })
          : matchMedia(query);
    },
  });
}

/** Opens a project from its desktop icon. */
export const openProject = (title: string) =>
  cy.contains('[data-cy="desktop-icon"]', `${title}.exe`).dblclick();

/** The content of the window of a project. */
export const projectContent = (title: string) => cy.contains('[data-cy="project"]', title);

// The parts below are used inside a project: `projectContent(title).find(currentPicture)`.
export const pictureArea = '[data-cy="picture-area"]';
export const currentPicture = '[data-cy="picture"][data-active="true"]';
export const pictureLoadedAhead = '[data-cy="picture"][data-active="false"]';
export const previousButton = '[data-cy="picture-previous"]';
export const nextButton = '[data-cy="picture-next"]';
export const picturePosition = '[data-cy="picture-position"]';
export const gifToggle = '[data-cy="gif-toggle"]';
