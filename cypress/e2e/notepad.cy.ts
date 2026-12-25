import { themeNames } from "../../features/theme/themeNames";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  chooseTheme,
  containerOf,
  desktopIcon,
  openApp,
  rectOf,
  taskbarEntryFor,
  windowOfType,
  zIndexOf,
} from "../support/windows";

// Notepad: a text that stays, whatever the visitor does with the window.

const text = "  Dear <b>visitor</b> &amp; friend,\n\nthis stays 😀 ";
const field = () => windowOfType("notepad").find('[data-cy="notepad-text"]');

const openNotepad = () => {
  desktopIcon("notepad").dblclick();
  field().should("have.focus");
};

/** Puts in a text at once, as pasting does. */
const paste = (value: string) =>
  field().then(($field) => {
    const area = $field[0] as HTMLTextAreaElement;
    const page = area.ownerDocument.defaultView as unknown as typeof globalThis;
    const { set } = Object.getOwnPropertyDescriptor(page.HTMLTextAreaElement.prototype, "value")!;
    set!.call(area, value);
    area.dispatchEvent(new page.Event("input", { bubbles: true }));
  });

const visitDesktop = (onBeforeLoad?: (win: Cypress.AUTWindow) => void) => {
  cy.viewport(1280, 720);
  cy.visit("/", { onBeforeLoad });
  windowOfType("theme-switcher").should("be.visible");
};

describe("Notepad", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it("opens from its icon, and the visitor can type at once", () => {
    const start = performance.now();
    visitDesktop();
    openNotepad();
    field().should("have.value", "");
    cy.focused().type("Hello{enter}you");
    field().should("have.value", "Hello\nyou");
    logFlowMetric("Notepad: open and type", start);
  });

  it("opens with only the keyboard, and Tab leaves the field", () => {
    const start = performance.now();
    visitDesktop();
    desktopIcon("notepad").focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    field().should("have.focus").and("have.value", "");
    cy.press(Cypress.Keyboard.Keys.TAB);
    field().should("not.have.focus").and("have.value", "");
    logFlowMetric("Notepad: keyboard", start);
  });

  it("has one window, which comes to the front again", () => {
    const start = performance.now();
    visitDesktop();
    openNotepad();
    openApp("contact");
    desktopIcon("notepad").dblclick();

    field().should("have.focus");
    windowOfType("notepad").should("have.length", 1);
    windowOfType("notepad").then(($notepad) => {
      windowOfType("contact").then(($contact) => {
        expect(zIndexOf($notepad)).to.be.greaterThan(zIndexOf($contact));
      });
    });
    cy.get('[data-cy="taskbar-entry"]').should("have.length", 3);
    logFlowMetric("Notepad: one window", start);
  });

  it("keeps the text after minimizing, closing and loading the page again", () => {
    const start = performance.now();
    visitDesktop();
    openNotepad();
    paste(text);

    windowOfType("notepad")
      .invoke("attr", "data-window-id")
      .then((id) => {
        windowOfType("notepad").find('[data-cy="window-minimize"]').click();
        windowOfType("notepad").should("not.exist");
        taskbarEntryFor(String(id)).find("button").first().click();
      });
    field().should("have.value", text);

    windowOfType("notepad").find('[data-cy="window-close"]').click();
    windowOfType("notepad").should("not.exist");
    openNotepad();
    field().should("have.value", text);

    cy.reload();
    windowOfType("theme-switcher").should("be.visible");
    windowOfType("notepad").should("not.exist");
    openNotepad();
    field().should("have.value", text);

    field().clear();
    cy.reload();
    windowOfType("theme-switcher").should("be.visible");
    openNotepad();
    field().should("have.value", "");
    logFlowMetric("Notepad: keep the text", start);
  });

  it("keeps the longest text exactly the same", () => {
    const start = performance.now();
    const longest = "0123456789".repeat(10_000);
    visitDesktop();
    openNotepad();
    field().should("have.attr", "maxlength", "100000");
    paste(longest);
    cy.reload();
    windowOfType("theme-switcher").should("be.visible");
    openNotepad();
    field().should(($field) => {
      expect($field.val() === longest, "the same text").to.eq(true);
    });
    logFlowMetric("Notepad: longest text", start);
  });

  it("sends nothing of the text to a server", () => {
    const start = performance.now();
    const secret = "my-secret-note";
    const sent: string[] = [];
    cy.intercept("**", (request) => {
      sent.push(
        `${request.url} ${JSON.stringify(request.headers)} ${JSON.stringify(request.body)}`,
      );
    });
    visitDesktop();
    openNotepad();
    paste(secret);
    windowOfType("notepad").find('[data-cy="window-close"]').click();
    cy.reload();
    windowOfType("theme-switcher").should("be.visible");
    openNotepad();
    field().should("have.value", secret);
    cy.then(() => {
      expect(sent.length, "requests seen").to.be.greaterThan(0);
      expect(sent.filter((request) => request.includes(secret))).to.deep.eq([]);
    });
    logFlowMetric("Notepad: private", start);
  });

  it("works during the visit when the browser does not allow storing", () => {
    const start = performance.now();
    visitDesktop((win) => {
      const { prototype } = (win as unknown as typeof globalThis).Storage;
      (["getItem", "setItem", "removeItem"] as const).forEach((name) => {
        const real = prototype[name] as (...args: string[]) => string | null;
        prototype[name] = function (this: Storage, ...args: string[]) {
          if (args[0] === "notepad") throw new Error("Storing is not allowed");
          return real.apply(this, args);
        } as never;
      });
    });
    openNotepad();
    paste(text);
    windowOfType("notepad").find('[data-cy="window-close"]').click();
    openNotepad();
    field().should("have.value", text);
    logFlowMetric("Notepad: no storage", start);
  });

  it("fits and keeps its text in every style, also with more text than fits", () => {
    const start = performance.now();
    const long = "a line of text\n".repeat(80);
    visitDesktop();
    // The notepad opens over the theme switcher.
    openNotepad();
    paste(long);
    openApp("theme-switcher");

    containerOf("notepad").then(($before) => {
      const { width, height } = rectOf($before);

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        field().should(($field) => {
          const area = $field[0] as HTMLTextAreaElement;
          const content = area.closest<HTMLElement>('[data-cy="window-content"]')!;
          const [inner, outer] = [area.getBoundingClientRect(), content.getBoundingClientRect()];
          expect(area.value === long, `${theme} text`).to.eq(true);
          expect(area.scrollHeight, `${theme} scrolls`).to.be.greaterThan(area.clientHeight);
          expect(content.scrollHeight, `${theme} window`).to.be.at.most(content.clientHeight);
          expect(inner.height, `${theme} fills`).to.be.greaterThan(outer.height * 0.85);
          expect(inner.width, `${theme} fills`).to.be.greaterThan(outer.width * 0.85);
        });
        containerOf("notepad").should(($after) => {
          expect([rectOf($after).width, rectOf($after).height]).to.deep.eq([width, height]);
        });
      });
    });
    logFlowMetric("Notepad: every style", start);
  });
});
