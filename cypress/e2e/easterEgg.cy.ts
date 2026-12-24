import { messages } from "../../content/en";
import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { expectAllReadable } from "../support/contrast";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  barSpace,
  chooseTheme,
  desktopIcon,
  dragWindow,
  rectOf,
  windowOfType,
} from "../support/windows";

// The DO NOT PRESS icon: ten error windows, each with the sound of the system.

/** What visitors should hear, not taken from the definitions. */
const soundOf: Partial<Record<ThemeName, string>> = {
  WinXP: "winXp",
  Win98: "win95",
  classicMac: "classicMac",
  ubuntu2404: "ubuntu2404",
  amiga: "amiga",
};

type Seen = { at: number; body: string };
let sounds: number[] = [];
let opened: Seen[] = [];

/** Notes when a sound starts and when an error window appears. */
function watch(win: Cypress.AUTWindow) {
  sounds = [];
  opened = [];
  const page = win as unknown as typeof globalThis;
  const { prototype } = page.AudioBufferSourceNode;
  const start = prototype.start;
  prototype.start = function (...when) {
    sounds.push(win.performance.now());
    return start.apply(this, when);
  };

  new page.MutationObserver((changes) => {
    for (const node of changes.flatMap(({ addedNodes }) => [...addedNodes])) {
      const text = (node as Element).querySelector?.('[data-cy="error-message"]');
      if (text) opened.push({ at: win.performance.now(), body: text.textContent });
    }
  }).observe(win.document, { childList: true, subtree: true });
}

const visitDesktop = (theme: ThemeName = "WinXP") => {
  cy.viewport(1280, 720);
  cy.setCookie("theme", theme);
  cy.visit("/", { onBeforeLoad: watch });
  windowOfType("theme-switcher").should("be.visible");
  windowOfType("contact").should("be.visible");
};

const errorWindows = () => windowOfType("error");
const okButton = () => errorWindows().filter('[data-active="true"]').find('[data-cy="error-ok"]');

/** Opens the icon as a visitor does: the mouse is on it before it is pressed. */
function openIcon(theme: ThemeName = "WinXP") {
  desktopIcon("do-not-press").trigger("pointerover");
  cy.wait("@sound").its("request.url").should("contain", `/sounds/${soundOf[theme]}.mp3`);
  desktopIcon("do-not-press").dblclick();
}

const expectComplete = () => {
  errorWindows().should("have.length", 10);
  okButton().should("have.focus");
};

describe("DO NOT PRESS", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.intercept("/sounds/*").as("sound");
  });

  it("opens ten error windows after each other, and leaves the others alone", () => {
    const start = performance.now();
    visitDesktop();
    const others = () =>
      cy
        .get('[data-cy="draggable-window"]')
        .then(($windows) =>
          [...$windows].map((window) => JSON.stringify(window.getBoundingClientRect())),
        );

    others().then((before) => {
      openIcon();
      expectComplete();

      errorWindows().should(($errors) => {
        const places = [...$errors].map((error) =>
          error.closest('[data-cy="draggable-window"]')!.getBoundingClientRect(),
        );
        places.slice(1).forEach((place, index) => {
          const [right, down] = [place.left - places[index].left, place.top - places[index].top];
          expect(right, "step to the right").to.be.within(20, 40);
          expect(down, "step down").to.be.closeTo(right, 0.5);
        });
        expect(new Set(opened.map(({ body }) => body)).size, "different messages").to.eq(10);
        expect(opened[9].at - opened[0].at, "time for ten windows").to.be.lessThan(2_000);
      });
      cy.get('[data-cy="taskbar-entry"]').should("have.length", 2);
      errorWindows().find('[data-cy="window-minimize"]').should("not.exist");

      // One by one, by turns with OK and with the close button.
      for (let left = 9; left >= 0; left -= 1) {
        if (left % 2) okButton().click();
        else errorWindows().filter('[data-active="true"]').find('[data-cy="window-close"]').click();
        errorWindows().should("have.length", left);
      }
      desktopIcon("do-not-press").should("have.focus");
      others().should("deep.equal", before);
    });
    logFlowMetric("Easter egg: ten windows", start);
  });

  it("works with only the keyboard", () => {
    const start = performance.now();
    visitDesktop();
    desktopIcon("do-not-press").focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    expectComplete();

    for (let left = 9; left >= 0; left -= 1) {
      // The Enter of Cypress does not press a button; Desktop.test.tsx does it with a real one.
      cy.focused().should("have.attr", "data-cy", "error-ok");
      cy.press(Cypress.Keyboard.Keys.SPACE);
      errorWindows().should("have.length", left);
    }
    desktopIcon("do-not-press").should("have.focus");
    logFlowMetric("Easter egg: keyboard", start);
  });

  it("starts the sound of the chosen style with every window, and is silent before", () => {
    const start = performance.now();
    (Object.keys(soundOf) as ThemeName[]).forEach((theme) => {
      visitDesktop(theme);
      cy.get('[data-cy="start-button"]').click().click();
      cy.get("@sound.all").then((requests) => {
        const before = requests.length;
        cy.then(() => expect(sounds, `${theme} before`).to.have.length(0));
        openIcon(theme);
        expectComplete();

        cy.get("@sound.all").should("have.length", before + 1);
        cy.then(() => {
          expect(sounds, `${theme} sounds`).to.have.length(10);
          sounds.forEach((at, index) => {
            expect(at - opened[index].at, `${theme} delay ${index + 1}`).to.be.within(-100, 100);
          });
        });
      });
    });
    logFlowMetric("Easter egg: sounds", start);
  });

  it("opens the windows as usual when there is no sound", () => {
    const start = performance.now();
    cy.intercept("/sounds/*", { statusCode: 404, body: "" }).as("sound");
    visitDesktop();
    openIcon();
    expectComplete();

    // An error in the page would make this test fail by itself.
    cy.then(() => expect(sounds).to.have.length(0));
    logFlowMetric("Easter egg: no sound", start);
  });

  it("never shows more than ten windows", () => {
    const start = performance.now();
    visitDesktop();
    openIcon();
    desktopIcon("do-not-press").dblclick();
    expectComplete();
    cy.then(() => expect(opened).to.have.length(10));

    okButton().click();
    errorWindows().should("have.length", 9);
    desktopIcon("do-not-press").dblclick();
    expectComplete();
    cy.then(() => expect(opened).to.have.length(20));
    logFlowMetric("Easter egg: twice", start);
  });

  it("uses messages of the chosen kind of system", () => {
    const start = performance.now();
    const { general, own } = messages.errors;
    const styles = { windows: "Win98", macintosh: "classicMac", linux: "ubuntu2404" } as const;

    (Object.keys(styles) as (keyof typeof styles)[]).forEach((kind) => {
      visitDesktop(styles[kind]);
      openIcon(styles[kind]);
      expectComplete();
      cy.then(() => {
        const bodies = opened.map(({ body }) => body);
        const mine = own[kind].map(({ body }) => body as string);
        const usual = general.map(({ body }) => body as string);
        expect(bodies.filter((body) => mine.includes(body)).length, kind).to.be.at.least(2);
        expect(
          bodies.filter((body) => ![...mine, ...usual].includes(body)),
          "others",
        ).to.have.length(0);
      });
    });
    logFlowMetric("Easter egg: messages per kind", start);
  });

  it("shows its icon and all ten windows in every style", () => {
    const start = performance.now();
    visitDesktop();
    // Out of the way of the error windows and the icons.
    dragWindow("theme-switcher", 670, 0);
    openIcon();
    expectComplete();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      errorWindows()
        .should("have.length", 10)
        .and(($errors) => {
          for (const error of $errors) {
            const { left, right, top, bottom } = error.getBoundingClientRect();
            expect(left, `${theme} left`).to.be.at.least(0);
            expect(right, `${theme} right`).to.be.at.most(1280);
            expect(top, `${theme} top`).to.be.at.least(barSpace);
            expect(bottom, `${theme} bottom`).to.be.at.most(720 - barSpace);
          }
          const content = $errors.last().find('[data-cy="window-content"]')[0];
          expect(content.scrollHeight, `${theme} content`).to.be.at.most(content.clientHeight);
          expectAllReadable($errors.last().find('[data-cy="error-message"]'), `${theme} message`);
        });

      ["notepad", "do-not-press"].forEach((id) => {
        desktopIcon(id).should(($icon) => {
          const { left, bottom } = rectOf($icon);
          const image = $icon.find("img")[0] as HTMLImageElement;
          expect(image.complete && image.naturalWidth, `${theme} ${id}`).to.be.greaterThan(0);
          expect(bottom, `${theme} ${id} bottom`).to.be.at.most(720 - barSpace);
          const onTop = $icon[0].ownerDocument.elementFromPoint(left + 50, bottom - 20);
          expect($icon[0].contains(onTop), `${theme} ${id} is not covered`).to.eq(true);
        });
      });
    });
    logFlowMetric("Easter egg: every style", start);
  });
});
