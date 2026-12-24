import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { answerOf } from "../support/answers";
import { expectAllReadable } from "../support/contrast";
import { logFlowMetric } from "../support/logFlowMetric";

// The error window for an address that does not exist. Reads no projects.

const { TAB, SPACE } = Cypress.Keyboard.Keys;
const unknownPage = "/this-page-does-not-exist";

const visitUnknownPage = (theme: ThemeName) => {
  cy.setCookie("theme", theme);
  cy.visit(unknownPage, { failOnStatusCode: false });
  cy.get('[data-cy="not-found"]').should("have.attr", "data-theme", theme);
};

const homeButton = () => cy.get('[data-cy="not-found-home"]');

const expectDesktop = (theme: ThemeName) => {
  cy.location("pathname").should("eq", "/");
  cy.get('[data-cy="desktop"]').should("be.visible").and("have.attr", "data-theme", theme);
};

/** Everything that can show the focus. */
const looksOf = (element: Element) => {
  const { outline, boxShadow, border, backgroundColor, backgroundImage } =
    getComputedStyle(element);
  return [outline, boxShadow, border, backgroundColor, backgroundImage].join("|");
};

describe("An address that does not exist", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it("gives an error from the server, already in the style of the visitor", () => {
    const themeOf = (page: Document) =>
      page.querySelector('[data-cy="not-found"]')?.getAttribute("data-theme");

    answerOf(unknownPage).then(({ status, page }) => {
      expect(status).to.eq(404);
      expect(themeOf(page), "without a cookie").to.eq("WinXP");
    });

    cy.setCookie("theme", "macSystem1");
    answerOf(unknownPage).then(({ status, page }) => {
      expect(status).to.eq(404);
      expect(themeOf(page), "with a cookie").to.eq("macSystem1");
      expect(page.querySelector("h1")?.textContent).to.eq("This page was not found");
    });
  });

  it("shows one complete, readable window with a visible focus in every style", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      visitUnknownPage(theme);
      cy.document().its("fonts.status").should("eq", "loaded");
      cy.get('[data-cy="window"]')
        .should("have.length", 1)
        .then(($window) => {
          const [shown] = $window;
          const { innerWidth, innerHeight } = shown.ownerDocument.defaultView!;
          const { left, right, top, bottom } = shown.getBoundingClientRect();
          expect(left, `${theme} left`).to.be.at.least(0);
          expect(top, `${theme} top`).to.be.at.least(0);
          expect(right, `${theme} right`).to.be.at.most(innerWidth);
          expect(bottom, `${theme} bottom`).to.be.at.most(innerHeight);

          const parts = [
            ...shown.querySelectorAll<HTMLElement>(
              '.window-title-bar span, [data-cy="window-content"], h1, p, button',
            ),
          ];
          expect(parts, `${theme} parts`).to.have.length(5);
          const cutOff = parts.filter(
            ({ scrollWidth, clientWidth, scrollHeight, clientHeight }) =>
              // Text inside a line has no size of its own.
              clientWidth > 0 && (scrollWidth > clientWidth || scrollHeight > clientHeight),
          );
          expect(
            cutOff.map(({ tagName, textContent }) => `${tagName} ${textContent}`),
            `${theme} cut off`,
          ).to.deep.eq([]);

          expectAllReadable(shown.querySelectorAll("h1, p, button"), theme);
        });

      homeButton().then(([button]) => {
        const before = looksOf(button);
        cy.press(TAB);
        homeButton()
          .should("have.focus")
          .should(([focused]) => expect(looksOf(focused), `${theme} focus`).not.to.eq(before));
      });
    });
    logFlowMetric("Not found: every style", start);
  });

  it("has nothing but the message: no bar, icons or window buttons", () => {
    visitUnknownPage("WinXP");
    homeButton().should("be.visible").and("have.text", "Go to the desktop");
    cy.get("button, a[href]").should("have.length", 1);
    cy.get('[data-cy="taskbar"], [data-cy="desktop-icon"]').should("not.exist");
  });

  it("has a button that also works without scripts", () => {
    answerOf(unknownPage).then(({ page }) => {
      const button = page.querySelector<HTMLButtonElement>('[data-cy="not-found-home"]')!;
      expect(button.type).to.eq("submit");
      expect(button.form?.getAttribute("action"), "where it leads").to.eq("/");
      expect(button.form?.method).to.eq("get");
    });
  });

  it("leads to the desktop in the same style, with the mouse and the keyboard", () => {
    const start = performance.now();

    visitUnknownPage("beOs");
    homeButton().click();
    expectDesktop("beOs");

    // Enter needs the text that comes with the key, which cy.press leaves out.
    const pressEnter = () => homeButton().type("{enter}");
    const pressSpace = () => cy.press(SPACE);

    for (const press of [pressEnter, pressSpace]) {
      visitUnknownPage("Win8");
      cy.press(TAB);
      homeButton().should("have.focus");
      press();
      expectDesktop("Win8");
    }
    logFlowMetric("Not found: to the desktop", start);
  });
});
