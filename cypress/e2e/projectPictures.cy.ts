import { logIn } from "../support/admin";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  currentPicture,
  expectPictureRequests,
  failPictures,
  gifToggle,
  nextButton,
  openProject,
  pictureArea,
  pictureBar,
  pictureLoadedAhead,
  picturePosition,
  previousButton,
  projectContent,
  servePictureFixtures,
  visitWithMotion,
} from "../support/pictures";
import { seedProjects } from "../support/testData";
import {
  chooseTheme,
  containerOf,
  dragWindow,
  endDrag,
  moveDrag,
  openApp,
  rectOf,
  startDrag,
  taskbarEntryFor,
  windowOfType,
} from "../support/windows";

// Project windows on the desktop: their layout and their pictures.

describe("Project layouts", () => {
  beforeEach(() => {
    cy.viewport(1280, 720); // a project window fits completely
    servePictureFixtures();
  });

  it("opens each project in its own layout", () => {
    const start = performance.now();
    const shapes = { landscape: 16 / 9, block: 1, mobile: 9 / 16 };

    cy.visit("/");
    [seedProjects.visibleA, seedProjects.visibleB, seedProjects.visibleC].forEach((project) => {
      openProject(project.title);
      projectContent(project.title)
        .should("be.visible")
        .and("have.attr", "data-layout", project.layout)
        .and("contain.text", project.description);

      projectContent(project.title)
        .find(pictureArea)
        .should(($area) => {
          const { width, height } = rectOf($area);
          expect(width / height, project.layout).to.be.closeTo(shapes[project.layout], 0.02);
        });

      // Visitors no longer choose the layout.
      projectContent(project.title)
        .contains("button", /landscape|block|mobile/i)
        .should("not.exist");

      windowOfType("projects").find('[data-cy="window-close"]').click();
      windowOfType("projects").should("not.exist");
    });
    logFlowMetric("Project: open each layout", start);
  });

  it("does not send the pictures of hidden projects with the desktop", () => {
    const start = performance.now();
    const { visibleB, hidden } = seedProjects;

    const checkDesktop = () =>
      cy
        .request("/")
        .its("body")
        .then((page: string) => {
          const sent = (text: string) => page.includes(text);

          expect(sent(visibleB.pictures[0].description), "description of project B").to.eq(true);
          expect(sent(visibleB.pictures[1].url), "second picture of project B").to.eq(true);
          expect(sent(hidden.pictures[0].description), "hidden description").to.eq(false);
          expect(sent(hidden.title), "hidden project").to.eq(false);
        });

    // The database refuses visitors; for a signed-in user only the app leaves hidden projects out.
    checkDesktop();
    logIn();
    checkDesktop();
    logFlowMetric("Project: keep hidden pictures private", start);
  });
});

// Project B has four pictures: a wide one, a GIF, a tall one and a small one.
const { visibleA, visibleB, visibleC, withoutPictures } = seedProjects;
const { SPACE, TAB, LEFT, RIGHT } = Cypress.Keyboard.Keys;
const failedText = "This picture could not be loaded.";

const inB = (selector: string) => projectContent(visibleB.title).find(selector);

function expectPosition(position: number) {
  inB(picturePosition).should("have.text", `${position} / 4`);
}

/** The current picture is shown at this position and has finished loading. */
function expectPicture(position: number) {
  expectPosition(position);
  inB(currentPicture)
    .should("be.visible")
    .and("have.attr", "data-status", "ready")
    .and("have.length", 1);
}

describe("Project pictures", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    servePictureFixtures();
  });

  it("goes through all pictures with the mouse", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(visibleB.title);
    expectPicture(1);
    for (const position of [2, 3, 4, 1]) {
      inB(nextButton).click();
      expectPicture(position);
    }
    for (const position of [4, 3, 2, 1]) {
      inB(previousButton).click();
      expectPicture(position);
    }
    logFlowMetric("Project: browse with the mouse", start);
  });

  it("goes through all pictures with only the keyboard", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(visibleB.title);
    expectPicture(1);

    windowOfType("projects").find('[data-cy="window-close"]').focus();
    cy.press(TAB);
    inB(previousButton).should("have.focus");
    cy.press(SPACE);
    expectPicture(4);
    inB(previousButton).should("have.focus");

    cy.press(TAB);
    inB(nextButton).should("have.focus");
    cy.press(SPACE);
    expectPicture(1);
    for (const position of [2, 3, 4, 1]) {
      cy.press(RIGHT);
      expectPicture(position);
      inB(nextButton).should("have.focus");
    }
    cy.press(LEFT);
    expectPicture(4);
    inB(nextButton).should("have.focus");
    logFlowMetric("Project: browse with the keyboard", start);
  });

  it("keeps everything in place for pictures of different shapes", () => {
    const start = performance.now();
    const parts = [pictureArea, pictureBar, previousButton, picturePosition, nextButton, "h2", "p"];

    const places = () =>
      windowOfType("projects").then(($window) =>
        JSON.stringify([
          rectOf($window),
          ...parts.map((part) => rectOf($window.find(part).not("[aria-live], [hidden] *"))),
        ]),
      );

    cy.visit("/");
    openProject(visibleB.title);
    expectPicture(1);
    places().then((before) => {
      for (const position of [2, 3, 4]) {
        // Cypress would scroll the window by itself before a click.
        inB(nextButton).click({ scrollBehavior: false });
        expectPicture(position);
        places().should("eq", before);
      }
    });
    logFlowMetric("Project: nothing moves while browsing", start);
  });

  it("shows one picture without controls", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(visibleA.title);
    projectContent(visibleA.title)
      .find(currentPicture)
      .should("have.attr", "data-status", "ready")
      .find("img")
      .should("have.attr", "alt", visibleA.title);
    projectContent(visibleA.title).find("button").should("not.exist");
    projectContent(visibleA.title).find(pictureBar).should("not.exist");
    logFlowMetric("Project: one picture", start);
  });

  it("keeps the picture of each of two windows", () => {
    const start = performance.now();
    const ids: string[] = [];
    const openB = (index: number) => {
      openProject(visibleB.title);
      windowOfType("projects")
        .should("have.length", 1)
        .invoke("attr", "data-window-id")
        .then((id) => (ids[index] = id!));
      expectPicture(1);
    };
    const minimize = () => {
      windowOfType("projects").find('[data-cy="window-minimize"]').click();
      windowOfType("projects").should("not.exist");
    };
    const restore = (index: number) =>
      cy.then(() => taskbarEntryFor(ids[index]).find("button").first().click());
    const expectIn = (index: number, position: number) =>
      cy.then(() =>
        cy
          .get(`[data-window-id="${ids[index]}"] ${picturePosition}`)
          .should("have.text", `${position} / 4`),
      );

    cy.visit("/");
    openB(0);
    inB(nextButton).click();
    expectPicture(2);
    minimize();

    openB(1);
    inB(nextButton).click();
    inB(nextButton).click();
    expectPicture(3);
    minimize();

    restore(0);
    expectIn(0, 2);
    restore(1);
    expectIn(1, 3);
    expectIn(0, 2);

    openApp("theme-switcher");
    chooseTheme("Win98");
    expectIn(0, 2);
    expectIn(1, 3);

    // A closed window forgets its picture.
    cy.then(() => taskbarEntryFor(ids[0]).find('[data-cy="taskbar-entry-close"]').click());
    cy.then(() => taskbarEntryFor(ids[1]).find('[data-cy="taskbar-entry-close"]').click());
    windowOfType("projects").should("not.exist");
    openB(0);
    logFlowMetric("Project: two windows", start);
  });

  it("loads pictures only when they are needed", () => {
    const start = performance.now();
    const expectAhead = () => inB(pictureLoadedAhead).should("have.attr", "data-status", "ready");

    cy.visit("/");
    // The desktop is done: every icon has its own small picture.
    cy.get('[data-cy="desktop-icon"] img').should(($images) => {
      $images.each((_, image) => {
        expect((image as HTMLImageElement).complete, "icon loaded").to.eq(true);
      });
    });
    expectPictureRequests(0);

    openProject(visibleB.title);
    expectPicture(1);
    expectAhead();
    expectPictureRequests(2);

    inB(nextButton).click();
    expectPicture(2);
    expectAhead();
    expectPictureRequests(3);

    inB(nextButton).click();
    expectPicture(3);
    expectAhead();
    expectPictureRequests(4);
    logFlowMetric("Project: load pictures when needed", start);
  });

  it("drags a window by its title bar, and not by its picture or controls", () => {
    const start = performance.now();
    const centerOf = ($element: JQuery<HTMLElement>) => {
      const { left, top, width, height } = rectOf($element);
      return { x: left + width / 2, y: top + height / 2 };
    };
    const expectAt = (left: number, top: number) =>
      containerOf("projects").should(($container) => {
        expect(rectOf($container).left, "left").to.be.closeTo(left, 1);
        expect(rectOf($container).top, "top").to.be.closeTo(top, 1);
      });

    cy.visit("/");
    openProject(visibleB.title);
    inB(nextButton).click();
    expectPicture(2);

    containerOf("projects").then(($container) => {
      const { left, top } = rectOf($container);
      dragWindow("projects", 60, -20);
      expectAt(left + 60, top - 20);
      expectPosition(2);

      for (const part of [nextButton, picturePosition, pictureArea]) {
        inB(part).then(($part) => {
          const from = centerOf($part);
          startDrag(from);
          moveDrag({ x: from.x - 80, y: from.y - 40 });
          endDrag({ x: from.x - 80, y: from.y - 40 });
        });
        expectAt(left + 60, top - 20);
      }
    });
    logFlowMetric("Project: drag a window with pictures", start);
  });

  it("has readable controls in every theme", () => {
    const start = performance.now();
    type Rgb = [number, number, number];

    const colours = (css: string) =>
      [...css.matchAll(/rgba?\((\d+), (\d+), (\d+)/g)].map((m) => m.slice(1, 4).map(Number) as Rgb);
    const luminance = (colour: Rgb) => {
      const [r, g, b] = colour.map((value) => {
        const part = value / 255;
        return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (one: Rgb, two: Rgb) => {
      const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
      return (light + 0.05) / (dark + 0.05);
    };

    /** The text colour against every colour of the background that is painted behind it. */
    const expectReadable = (theme: string, part: string, background: string) =>
      inB(part).should(($part) => {
        const [text] = colours($part.css("color"));
        const behind = $part.closest(background);
        const gradient = colours(behind.css("background-image"));
        const all = gradient.length > 0 ? gradient : colours(behind.css("background-color"));

        expect(all, `${theme} ${part} background`).not.to.have.length(0);
        expect(behind.css("background-color") + behind.css("background-image")).not.to.eq(
          "rgba(0, 0, 0, 0)none",
        );
        for (const colour of all) {
          expect(contrast(text, colour), `${theme} ${part} on ${colour}`).to.be.at.least(4.5);
        }
      });

    cy.visit("/");
    openProject(visibleB.title);
    inB(nextButton).click();
    expectPicture(2);
    openApp("theme-switcher");

    for (const theme of ["Win98", "WinXP", "classicMac"]) {
      chooseTheme(theme);
      expectReadable(theme, picturePosition, pictureBar);
      for (const button of [previousButton, nextButton, gifToggle]) {
        expectReadable(theme, button, "button");
      }
    }
    logFlowMetric("Project: readable controls", start);
  });
});

describe("Project GIFs", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    servePictureFixtures();
  });

  const expectPlaying = () => {
    inB(currentPicture)
      .should("have.attr", "data-playing", "true")
      .find("img")
      .should("be.visible")
      .and("have.attr", "src")
      .and("match", /^blob:/);
    inB(gifToggle).should("have.attr", "aria-label", "Stop GIF");
  };

  /** Stopped is the first image of the GIF, which is red. */
  const expectStopped = () => {
    inB(currentPicture)
      .should("have.attr", "data-playing", "false")
      .find("img")
      .should("not.exist");
    inB(currentPicture)
      .find("canvas")
      .should("be.visible")
      .and(($canvas) => {
        const canvas = $canvas[0] as HTMLCanvasElement;
        const { data } = canvas.getContext("2d")!.getImageData(canvas.width / 2, 20, 1, 1);
        expect([...data], "colour of the still").to.deep.eq([255, 0, 0, 255]);
      });
    inB(gifToggle).should("have.attr", "aria-label", "Play GIF");
  };

  it("plays, stops and restarts a GIF", () => {
    const start = performance.now();

    visitWithMotion("normal");
    openProject(visibleB.title);
    expectPicture(1);
    inB(gifToggle).should("not.exist");
    inB(nextButton).click();
    expectPicture(2);
    expectPlaying();

    inB(currentPicture)
      .find("img")
      .invoke("attr", "src")
      .then((firstStart) => {
        inB(gifToggle).click();
        expectStopped();

        inB(gifToggle).should("have.focus");
        cy.press(SPACE);
        expectPlaying();
        // A new address, so the browser begins at the first image again.
        inB(currentPicture).find("img").should("have.attr", "src").and("not.eq", firstStart);
        cy.press(SPACE);
        expectStopped();
      });
    logFlowMetric("Project: stop and start a GIF", start);
  });

  it("keeps a GIF still with less motion until play is chosen", () => {
    const start = performance.now();

    visitWithMotion("less");
    openProject(visibleB.title);
    expectPicture(1);
    inB(nextButton).click();
    expectPicture(2);
    expectStopped();

    inB(gifToggle).click();
    expectPlaying();

    inB(nextButton).click();
    expectPicture(3);
    inB(previousButton).click();
    expectPicture(2);
    expectStopped();
    logFlowMetric("Project: GIF with less motion", start);
  });
});

describe("Missing and broken project pictures", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    servePictureFixtures();
  });

  it("shows a message for a broken picture and keeps the others reachable", () => {
    const start = performance.now();
    failPictures("h_600"); // the third one

    cy.visit("/");
    openProject(visibleB.title);
    expectPicture(1);
    inB(nextButton).click();
    expectPicture(2);
    projectContent(visibleB.title).contains(failedText).should("not.be.visible");

    inB(nextButton).click();
    expectPosition(3);
    inB(currentPicture)
      .should("have.attr", "data-status", "failed")
      .and("be.visible")
      .and("have.text", failedText)
      .find("img, canvas")
      .should("not.exist");

    inB(nextButton).click();
    expectPicture(4);
    inB(previousButton).click();
    inB(previousButton).click();
    expectPicture(2);
    logFlowMetric("Project: broken picture", start);
  });

  it("shows the message when the only picture is broken", () => {
    const start = performance.now();
    failPictures("h_600");

    cy.visit("/");
    openProject(visibleC.title);
    projectContent(visibleC.title)
      .should("contain.text", visibleC.description)
      .find(currentPicture)
      .should("be.visible")
      .and("have.text", failedText);
    projectContent(visibleC.title).find("button").should("not.exist");
    logFlowMetric("Project: only picture is broken", start);
  });

  it("shows a project without pictures as text only", () => {
    const start = performance.now();

    cy.visit("/", {
      onBeforeLoad: (win) => cy.spy(win.console, "error").as("consoleError"),
    });
    openProject(withoutPictures.title);
    projectContent(withoutPictures.title)
      .should("be.visible")
      .and("contain.text", withoutPictures.description)
      .and("contain.text", withoutPictures.tags[0])
      .and("contain.text", withoutPictures.duration)
      .find("a")
      .should("have.attr", "href", withoutPictures.Github_Link);

    projectContent(withoutPictures.title)
      .find('[data-cy^="picture"], img, button')
      .should("not.exist");
    // No empty column: the description uses the whole width.
    projectContent(withoutPictures.title).should(($project) => {
      const text = $project.find("p").parent()[0].getBoundingClientRect();
      expect(text.width / rectOf($project).width, "used width").to.be.greaterThan(0.9);
    });
    cy.get("@consoleError").should("not.have.been.called");
    logFlowMetric("Project: no pictures", start);
  });
});
