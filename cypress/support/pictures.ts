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

let windowRequests: string[] = [];

const tellBrowser = (command: string, params = {}) =>
  cy.then(() => Cypress.automation("remote:debugger:protocol", { command, params }));

/** Makes the browser this many times slower, until it gets 1. Shows faults of slow computers. */
export const slowDown = (rate: number) => tellBrowser("Emulation.setCPUThrottlingRate", { rate });

/** Call before `cy.visit`. Starts counting the pictures that project windows ask for. */
export function servePictureFixtures() {
  windowRequests = [];
  // Pictures of the test before this one would not be asked for again.
  tellBrowser("Network.clearBrowserCache");

  cy.intercept(pictureRequest, (request) => {
    const url = decodeURIComponent(request.url);
    const fixture = fixtureFor(url);
    const extension = fixture.split(".")[1] as keyof typeof contentTypes;

    if (windowPicture.test(url)) windowRequests.push(url);
    request.reply({
      fixture: `pictures/${fixture},null`,
      headers: {
        "content-type": contentTypes[extension],
        "access-control-allow-origin": "*",
        // As Cloudinary does. React and next/image set the address of a picture again when it is on
        // the page; a browser that may not keep the picture then asks for it twice when it is slow.
        "cache-control": "private, max-age=2592000",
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

/** Checks how many pictures the project windows have asked for since the test started. */
export const expectPictureRequests = (count: number) =>
  cy.wrap(null, { log: false }).should(() => {
    // With the addresses, to see which picture is one too many.
    expect(windowRequests, `pictures asked for: ${windowRequests.join(", ")}`).to.have.length(
      count,
    );
  });

/** Visits the desktop with a chosen system setting, whatever the setting of this computer is. */
export function visitWithMotion(motion: "normal" | "less") {
  cy.visit("/", {
    onBeforeLoad(win) {
      const matchMedia = win.matchMedia.bind(win);
      const lessMotionQuery = "(prefers-reduced-motion: reduce)";

      win.matchMedia = (query) =>
        query === lessMotionQuery
          ? Object.assign(new win.EventTarget(), {
              matches: motion === "less",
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
export const pictureBar = '[data-cy="picture-bar"]';
export const picturePosition = '[data-cy="picture-position"]';
export const gifToggle = '[data-cy="gif-toggle"]';
