import { themeNames } from "../../features/theme/themeNames";
import { expectAllReadable } from "../support/contrast";
import {
  alwaysRandom,
  expectState,
  gamePart,
  resultTexts,
  visitDesktop,
  type GameName,
} from "../support/games";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  barSpace,
  chooseTheme,
  containerOf,
  desktopIcon,
  openApp,
  rectOf,
  taskbarEntryFor,
  windowOfType,
} from "../support/windows";

// What all games share, and the two small games. Pinball has its own file.

/** Puts the mines on the squares 0 to 9: the first row, and the start of the second. */
const minesFirst = alwaysRandom(0);
/** Puts the first food two squares to the right of the head, and the next one behind the snake. */
const foodAhead = alwaysRandom(0.5277);

const square = (index: number) => windowOfType("minesweeper").find(`[data-square="${index}"]`);
const {
  DOWN: ARROW_DOWN,
  RIGHT: ARROW_RIGHT,
  UP: ARROW_UP,
  ENTER,
  SPACE,
  TAB,
} = Cypress.Keyboard.Keys;
const snakeField = () => windowOfType("snake").find('[data-cy="snake-field"]');

describe("Games", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it("open from their icon, and fit completely in every style", () => {
    const start = performance.now();
    const games: GameName[] = ["snake", "minesweeper", "pinball"];
    visitDesktop();
    games.forEach((game) => {
      desktopIcon(game).dblclick();
      windowOfType(game).should("be.visible");
    });
    gamePart("minesweeper", "level-expert").click({ force: true });
    windowOfType("minesweeper").find("[data-square]").should("have.length", 480);
    windowOfType("pinball").find("canvas", { timeout: 20_000 });
    openApp("theme-switcher");

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      games.forEach((game) => {
        containerOf(game).should(($window) => {
          const { left, right, top, bottom } = rectOf($window);
          const content = $window.find('[data-cy="window-content"]')[0];
          expect(left, `${theme} ${game} left`).to.be.at.least(0);
          expect(right, `${theme} ${game} right`).to.be.at.most(1280);
          expect(top, `${theme} ${game} top`).to.be.at.least(barSpace);
          expect(bottom, `${theme} ${game} bottom`).to.be.at.most(720 - barSpace);
          expect(content.scrollHeight, `${theme} ${game} height`).to.be.at.most(
            content.clientHeight,
          );
          expect(content.scrollWidth, `${theme} ${game} width`).to.be.at.most(content.clientWidth);
          expectAllReadable(
            $window.find('[data-cy^="game-"]:not(:disabled)').filter((_, part) => !!part.innerText),
            `${theme} ${game}`,
          );
        });
      });
    });
    logFlowMetric("Games: every style", start);
  });

  it("wait when the visitor does something else, and go on with Continue", () => {
    const start = performance.now();
    visitDesktop(minesFirst);
    desktopIcon("minesweeper").dblclick();
    square(10).click();
    expectState("minesweeper", "running");

    const comeBack = () => {
      expectState("minesweeper", "paused");
      gamePart("minesweeper", "continue").should("have.focus");
      gamePart("minesweeper", "status")
        .invoke("text")
        .then((before) => {
          cy.wait(1_200); // the clock may not move, so there is nothing to wait for
          gamePart("minesweeper", "status").should("have.text", before);
          gamePart("minesweeper", "continue").click();
          expectState("minesweeper", "running");
          square(10).should("have.focus");
          gamePart("minesweeper", "status").should("not.have.text", before);
        });
    };

    // Another window in front.
    openApp("about");
    expectState("minesweeper", "paused");
    desktopIcon("minesweeper").dblclick();
    windowOfType("minesweeper").should("have.length", 1);
    comeBack();

    windowOfType("minesweeper").find('[data-cy="window-minimize"]').click();
    windowOfType("minesweeper").should("not.exist");
    desktopIcon("minesweeper").dblclick();
    comeBack();

    // Another tab of the browser.
    const showPage = (visible: boolean) =>
      cy.document().then((page) => {
        Object.defineProperty(page, "hidden", { configurable: true, get: () => !visible });
        page.dispatchEvent(new Event("visibilitychange"));
      });
    showPage(false);
    expectState("minesweeper", "paused");
    showPage(true);
    comeBack();
    logFlowMetric("Games: pause", start);
  });

  it("keep the round in another style, and lose it when the window is closed", () => {
    const start = performance.now();
    visitDesktop(minesFirst);
    desktopIcon("minesweeper").dblclick();
    square(10).click();
    windowOfType("minesweeper")
      .invoke("attr", "data-window-id")
      .then((id) => {
        openApp("theme-switcher");
        chooseTheme("nextStep");
        expectState("minesweeper", "paused");
        taskbarEntryFor(String(id)).find("button").first().click();
      });
    windowOfType("minesweeper").find("[data-hides-field]").should("be.visible");
    gamePart("minesweeper", "continue").click();
    square(10).should("have.text", "4");

    windowOfType("minesweeper").find('[data-cy="window-close"]').click();
    desktopIcon("minesweeper").dblclick();
    expectState("minesweeper", "ready");
    square(10).should("have.text", "");
    gamePart("minesweeper", "best").click();
    windowOfType("minesweeper").should("contain.text", "No high scores yet");
    logFlowMetric("Games: another style and closing", start);
  });
});

describe("Minesweeper", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it("is won with only the mouse, and keeps the result without sending it", () => {
    const start = performance.now();
    const sent: string[] = [];
    cy.intercept("**", (request) => {
      sent.push(`${request.method} ${request.url} ${JSON.stringify(request.body)}`);
    });
    visitDesktop(minesFirst);
    desktopIcon("minesweeper").dblclick();
    square(10).click();
    square(10).should("have.text", "4");
    square(3).rightclick();
    square(3).click();
    square(3).should("have.attr", "data-square-state", "flag");
    gamePart("minesweeper", "status").should("contain.text", "Mines: 9");
    square(80).click();

    gamePart("minesweeper", "over")
      .invoke("text")
      .should("match", /^You won in \d+\.\d s$/);
    windowOfType("minesweeper").find('[data-cy="best-result"][data-new]').should("have.length", 1);

    windowOfType("minesweeper")
      .find('[data-cy="best-result"]')
      .then(($rows) => {
        const [result] = resultTexts($rows);
        cy.reload();
        desktopIcon("minesweeper").dblclick();
        gamePart("minesweeper", "best").click();
        windowOfType("minesweeper")
          .find('[data-cy="best-result"]')
          .should(($after) => {
            expect($after).to.have.length(1);
            expect(result).to.include(resultTexts($after)[0].trim());
          });
      });

    // Every level has a list of its own.
    gamePart("minesweeper", "level-expert").click();
    windowOfType("minesweeper").should("contain.text", "No high scores yet");
    cy.then(() => {
      expect(sent.length, "requests seen").to.be.greaterThan(0);
      expect(sent.filter((request) => /playedMs|endedAt|best-results/.test(request))).to.deep.eq(
        [],
      );
      expect(sent.filter((request) => !request.startsWith("GET"))).to.deep.eq([]);
    });
    logFlowMetric("Minesweeper: win with the mouse", start);
  });

  it("is lost and won with only the keyboard", () => {
    const start = performance.now();
    visitDesktop(minesFirst);
    desktopIcon("minesweeper").focus();
    cy.press(ENTER);
    square(0).should("have.focus");
    cy.press(ARROW_DOWN);
    cy.press(ARROW_RIGHT);
    square(10).should("have.focus");
    // The Enter of Cypress does not press a button; MinesweeperApp.test.tsx does it with a real one.
    cy.press(SPACE);
    square(10).should("have.text", "4");
    cy.press(ARROW_UP);
    cy.press("f");
    square(1).should("have.attr", "data-square-state", "flag");
    cy.press(SPACE);
    expectState("minesweeper", "running");
    cy.press("f");
    cy.press(SPACE);
    gamePart("minesweeper", "over").should("have.text", "You hit a mine");
    windowOfType("minesweeper").find('[data-square-state="mine"]').should("have.length", 10);
    windowOfType("minesweeper").find('[data-cy="best-result"]').should("not.exist");

    // Backwards out of the field to the buttons.
    gamePart("minesweeper", "new").focus();
    cy.press(SPACE);
    square(1).should("have.focus").and("have.attr", "data-square-state", "closed");
    for (let step = 0; step < 4; step += 1) cy.press(ARROW_DOWN);
    square(37).should("have.focus");
    cy.press(SPACE);
    gamePart("minesweeper", "over").should("contain.text", "You won");
    logFlowMetric("Minesweeper: keyboard", start);
  });
});

describe("Snake", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it("is played with only the keyboard, and keeps the best results", () => {
    const start = performance.now();
    visitDesktop(foodAhead);
    desktopIcon("snake").focus();
    cy.press(ENTER);
    snakeField().should("have.focus").and("have.attr", "data-length", "3");
    cy.press(ARROW_RIGHT);
    gamePart("snake", "status").should("have.text", "1 point");
    snakeField().should("have.attr", "data-length", "4");
    gamePart("snake", "over").should("have.text", "Game over: 1 point");
    windowOfType("snake").find('[data-cy="best-result"][data-new]').should("have.length", 1);

    // From the list to its button, and out of the game.
    cy.press(TAB);
    gamePart("snake", "close-panel").should("have.focus");
    cy.press(SPACE);
    snakeField().should("have.focus");
    cy.press(TAB);
    snakeField().should("not.have.focus");

    gamePart("snake", "new").focus();
    cy.press(SPACE);
    cy.press(ARROW_UP);
    gamePart("snake", "over").should("have.text", "Game over: 0 points");

    cy.reload();
    desktopIcon("snake").dblclick();
    gamePart("snake", "best").click();
    windowOfType("snake")
      .find('[data-cy="best-result"]')
      .should(($rows) => {
        expect($rows).to.have.length(1);
        expect(resultTexts($rows)[0]).to.include("1 point");
      });
    logFlowMetric("Snake: keyboard", start);
  });
});
