import { expectState, gamePart, visitDesktop } from "../support/games";
import { logFlowMetric } from "../support/logFlowMetric";
import { desktopIcon, windowOfType } from "../support/windows";

// Space Cadet: the original program in a window, without buttons of the site. Esc opens its menu.
// A round takes minutes, so these tests let the program play on without drawing. That function is
// part of the program, but the site does not use it.

type Program = { _web_skip: (milliseconds: number) => void; _web_points: () => number };
type PinballWindow = Cypress.AUTWindow & { pinball?: Program };

const table = () => windowOfType("pinball").find("canvas");
const loadTime = 30_000;

/** Keeps the program where the test can find it. */
const keepProgram = () =>
  cy.intercept("/pinball/pinball.js", (request) => {
    delete request.headers["if-none-match"];
    delete request.headers["if-modified-since"];
    request.continue((response) => {
      const body = String(response.body);
      expect(body).to.include("export default createPinball");
      response.body = body.replace(
        "export default createPinball",
        "export default (options) => createPinball({ ...options, preRun: [...options.preRun, (program) => { window.pinball = program; }] })",
      );
    });
  });

const program = () => cy.window().then((win) => (win as PinballWindow).pinball!);
const skip = (milliseconds: number) => program().then((pinball) => pinball._web_skip(milliseconds));
const space = { key: " ", code: "Space", keyCode: 32, which: 32 };
/** The program looks at its keys once per picture. */
const nextPictures = () =>
  cy.window({ log: false }).then(
    (win) =>
      new Cypress.Promise<void>((resolve) => {
        win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve()));
      }),
  );

const launch = (press: () => void, release: () => void) => {
  press();
  nextPictures();
  skip(1_500);
  release();
  nextPictures();
};
// Forced: the round can end during a launch, and then the list of results is over the table.
const launchWithKeys = () =>
  launch(
    () => table().trigger("keydown", { ...space, force: true }),
    () => table().trigger("keyup", { ...space, force: true }),
  );

/** Launches balls until the round is over: with nobody at the flippers that is soon. */
const playToTheEnd = (ballsLeft = 40) => {
  skip(25_000);
  nextPictures();
  cy.get('[data-cy="game"][data-game="pinball"]').then(($game) => {
    if ($game.attr("data-state") === "finished" || ballsLeft === 0) return;

    launchWithKeys();
    playToTheEnd(ballsLeft - 1);
  });
};

const openMenu = () => {
  cy.press(Cypress.Keyboard.Keys.ESC);
  expectState("pinball", "paused");
};

const openPinball = () => {
  desktopIcon("pinball").dblclick();
  expectState("pinball", "running", loadTime);
  table().should("have.focus");
};

describe("Pinball", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it("is only downloaded when it is opened, and is played to a result", () => {
    const start = performance.now();
    const asked: string[] = [];
    cy.intercept({ url: "/pinball/**", middleware: true }, (request) => {
      asked.push(new URL(request.url).pathname);
    });
    keepProgram();
    visitDesktop();
    desktopIcon("snake").dblclick();
    windowOfType("snake").should("be.visible");
    cy.then(() => expect(asked).to.deep.eq([]));

    openPinball();
    cy.then(() => {
      expect(asked.toSorted()).to.deep.eq([
        "/pinball/pinball.data",
        "/pinball/pinball.js",
        "/pinball/pinball.wasm",
      ]);
    });

    playToTheEnd();
    expectState("pinball", "finished");
    program().then((pinball) => {
      const points = `${pinball._web_points().toLocaleString("en-US")} points`;
      expect(pinball._web_points()).to.be.greaterThan(0);
      gamePart("pinball", "over").should("have.text", `Game over: ${points}`);
      windowOfType("pinball")
        .find('[data-cy="best-result"][data-new]')
        .should("have.length", 1)
        .and("contain.text", points);

      cy.reload();
      openPinball();
      windowOfType("pinball").find('[data-cy^="game-"]').should("not.exist");
      openMenu();
      windowOfType("pinball").find('[data-cy="best-result"]').should("contain.text", points);
    });
    logFlowMetric("Pinball: load and play", start);
  });

  it("is played with only the mouse", () => {
    const start = performance.now();
    keepProgram();
    visitDesktop();
    openPinball();
    skip(8_000);
    // The ball of a launch can fall back, so there may be a second one.
    const launchUntilPoints = (left: number) => {
      launch(
        () => table().trigger("mousedown", { button: 1, buttons: 4 }),
        () => table().trigger("mouseup", { button: 1, buttons: 0 }),
      );
      skip(6_000);
      nextPictures();
      program().then((pinball) => {
        if (pinball._web_points() === 0 && left > 0) launchUntilPoints(left - 1);
      });
    };
    launchUntilPoints(5);
    program().should((pinball) => expect(pinball._web_points()).to.be.greaterThan(0));

    // The right button is a flipper here, not the menu of the browser.
    table().then(($table) => {
      const menu = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
      $table[0].dispatchEvent(menu);
      expect(menu.defaultPrevented).to.eq(true);
    });
    logFlowMetric("Pinball: mouse", start);
  });

  it("says that it cannot be loaded, and works when it is tried again", () => {
    const start = performance.now();
    cy.intercept({ url: "/pinball/pinball.data", times: 1 }, { statusCode: 503, body: "" });
    visitDesktop();
    desktopIcon("pinball").dblclick();
    windowOfType("pinball")
      .find('[data-cy="pinball-failed"]', { timeout: loadTime })
      .should("contain.text", "Space Cadet could not be loaded.");
    desktopIcon("notepad").dblclick();
    windowOfType("notepad").should("be.visible");

    desktopIcon("pinball").dblclick();
    gamePart("pinball", "try-again").click();
    expectState("pinball", "running", loadTime);
    logFlowMetric("Pinball: fail and try again", start);
  });

  it("leaves the keys to other windows, waits, and does not load again", () => {
    const start = performance.now();
    let downloads = 0;
    cy.intercept("/pinball/pinball.data", () => {
      downloads += 1;
    });
    visitDesktop();
    openPinball();

    desktopIcon("notepad").dblclick();
    expectState("pinball", "paused");
    windowOfType("notepad").find('[data-cy="notepad-text"]').should("have.focus");
    ["z", "x", "/", "."].forEach((key) => cy.press(key));
    windowOfType("notepad").find('[data-cy="notepad-text"]').should("have.value", "zx/.");

    desktopIcon("pinball").dblclick();
    gamePart("pinball", "continue").should("have.focus").click();
    expectState("pinball", "running");

    cy.press(Cypress.Keyboard.Keys.TAB);
    table().should("not.have.focus");

    table().focus();
    openMenu();
    gamePart("pinball", "sound").should("have.text", "Sound: on").click();
    gamePart("pinball", "sound").should("have.text", "Sound: off");
    gamePart("pinball", "new").click();
    expectState("pinball", "running");
    table().should("have.focus");

    windowOfType("pinball").find('[data-cy="window-close"]').click();
    windowOfType("pinball").should("not.exist");
    openPinball();
    openMenu();
    gamePart("pinball", "sound").should("have.text", "Sound: off");
    cy.then(() => expect(downloads).to.eq(1));
    logFlowMetric("Pinball: keys and pause", start);
  });
});
