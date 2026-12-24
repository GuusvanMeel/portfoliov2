import { themeNames } from "../../features/theme/themeNames";
import { logFlowMetric } from "../support/logFlowMetric";
import { seedProjects } from "../support/testData";
import {
  chooseTheme,
  fullNames,
  openApp,
  taskbarEntryFor,
  windowOfType,
  zIndexOf,
} from "../support/windows";

// Desktop behaviour as visitors experience it. These tests never write data; projects come
// from the test database seed.

describe("Desktop", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit("/");
    cy.get('[data-cy="desktop"]').should("exist");
  });

  it("opens with the theme switcher in front of the contact window", () => {
    const start = performance.now();
    windowOfType("contact").should("be.visible");
    windowOfType("theme-switcher").should("be.visible");
    taskbarEntryFor("theme-switcher-startup").should("have.attr", "data-active", "true");
    taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "false");
    windowOfType("theme-switcher").then(($switcher) => {
      windowOfType("contact").then(($contact) => {
        expect(zIndexOf($switcher)).to.be.greaterThan(zIndexOf($contact));
      });
    });
    logFlowMetric("Desktop: startup", start);
  });

  it("opens a window from the start menu in front and makes it active", () => {
    const start = performance.now();
    openApp("about");

    windowOfType("about")
      .should("be.visible")
      .invoke("attr", "data-window-id")
      .then((aboutId) => {
        taskbarEntryFor(String(aboutId)).should("have.attr", "data-active", "true");
        taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "false");
      });

    windowOfType("about").then(($about) => {
      windowOfType("contact").then(($contact) => {
        expect(zIndexOf($about)).to.be.greaterThan(zIndexOf($contact));
      });
    });
    logFlowMetric("Desktop: open window", start);
  });

  it("brings a window behind to the front when it is clicked", () => {
    const start = performance.now();
    openApp("about");
    windowOfType("about").should("be.visible");

    windowOfType("contact").find(".window-title-bar").click();

    windowOfType("contact").then(($contact) => {
      windowOfType("about").then(($about) => {
        expect(zIndexOf($contact)).to.be.greaterThan(zIndexOf($about));
      });
    });
    taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "true");
    logFlowMetric("Desktop: bring to front", start);
  });

  it("minimizes a window and restores it from the taskbar in front", () => {
    const start = performance.now();
    openApp("about");
    windowOfType("about").should("be.visible");

    windowOfType("contact").find('[data-cy="window-minimize"]').click();
    windowOfType("contact").should("not.exist");
    taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "false");

    taskbarEntryFor("Contact-startup").find("button").first().click();
    windowOfType("contact").should("be.visible");
    taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "true");
    windowOfType("contact").then(($contact) => {
      windowOfType("about").then(($about) => {
        expect(zIndexOf($contact)).to.be.greaterThan(zIndexOf($about));
      });
    });
    logFlowMetric("Desktop: minimize and restore", start);
  });

  it("closes a window with its own close button", () => {
    const start = performance.now();
    windowOfType("contact").find('[data-cy="window-close"]').click();
    windowOfType("contact").should("not.exist");
    taskbarEntryFor("Contact-startup").should("not.exist");
    logFlowMetric("Desktop: close via window", start);
  });

  it("closes a window from the taskbar", () => {
    const start = performance.now();
    taskbarEntryFor("Contact-startup").find('[data-cy="taskbar-entry-close"]').click();
    windowOfType("contact").should("not.exist");
    taskbarEntryFor("Contact-startup").should("not.exist");
    logFlowMetric("Desktop: close via taskbar", start);
  });

  it("applies every theme to the desktop and the taskbar", () => {
    const start = performance.now();
    themeNames.forEach((theme) => {
      chooseTheme(theme);
      cy.get('[data-cy="taskbar"]').should("contain.text", fullNames[theme]);
    });
    logFlowMetric("Desktop: switch themes", start);
  });

  it("opens a project window from a project .exe icon and hides hidden projects", () => {
    const start = performance.now();
    const project = seedProjects.visibleA;

    cy.contains('[data-cy="desktop-icon"]', `${project.title}.exe`).dblclick();
    windowOfType("projects")
      .should("be.visible")
      .and("contain.text", project.title)
      .and("contain.text", project.description)
      .and("contain.text", project.tags[0]);

    cy.contains('[data-cy="desktop-icon"]', seedProjects.visibleB.title).should("exist");
    cy.contains('[data-cy="desktop-icon"]', seedProjects.hidden.title).should("not.exist");
    logFlowMetric("Desktop: open project", start);
  });

  it("opens a project with Enter", () => {
    const start = performance.now();
    const { title } = seedProjects.visibleA;

    cy.contains('[data-cy="desktop-icon"]', `${title}.exe`).focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    windowOfType("projects").should("have.length", 1).and("contain.text", title);
    logFlowMetric("Desktop: open project with Enter", start);
  });

  it("opens and closes the start menu", () => {
    const start = performance.now();
    cy.get('[data-cy="start-menu"]').should("not.exist");

    cy.get('[data-cy="start-button"]').click();
    cy.get('[data-cy="start-menu"]')
      .should("be.visible")
      .find('[data-cy="start-menu-item"]')
      .then(($items) => {
        const names = [...$items].map((item) => item.textContent);
        expect(names).to.deep.eq(["Theme switcher", "About me", "Contact", "Admin login"]);
      });
    cy.get('[data-cy="start-button"]').should("have.attr", "aria-expanded", "true");

    // The start button toggles the menu closed again.
    cy.get('[data-cy="start-button"]').click();
    cy.get('[data-cy="start-menu"]').should("not.exist");

    // A click anywhere else on the page also closes it.
    cy.get('[data-cy="start-button"]').click();
    cy.get('[data-cy="start-menu"]').should("be.visible");
    cy.get('[data-cy="desktop"]').click(700, 300);
    cy.get('[data-cy="start-menu"]').should("not.exist");
    logFlowMetric("Desktop: start menu", start);
  });

  it("shows one taskbar entry per open window and marks the front one", () => {
    const start = performance.now();
    openApp("about");
    windowOfType("about").should("be.visible");

    cy.get('[data-cy="taskbar-entry"]').should("have.length", 3);
    cy.get('[data-cy="taskbar-entry"][data-active="true"]')
      .should("have.length", 1)
      .and("contain.text", "About");

    windowOfType("about").find('[data-cy="window-close"]').click();
    cy.get('[data-cy="taskbar-entry"]').should("have.length", 2);
    logFlowMetric("Desktop: taskbar entries", start);
  });

  it("keeps the chosen theme after a page reload, from the first server render", () => {
    const start = performance.now();
    chooseTheme("Win98");
    cy.getCookie("theme").its("value").should("eq", "Win98");

    // The raw server HTML is the first render: it must already carry the chosen theme.
    cy.request("/").its("body").should("contain", 'data-theme="Win98"');

    cy.reload();
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "Win98");
    logFlowMetric("Desktop: theme after reload", start);
  });

  it("renders a saved theme without hydration errors", () => {
    cy.setCookie("theme", "classicMac");
    cy.visit("/", {
      onBeforeLoad(win) {
        cy.spy(win.console, "error").as("consoleError");
      },
    });
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
    cy.get("@consoleError").then((spy) => {
      const calls = (spy as unknown as sinon.SinonSpy).getCalls();
      const hydrationErrors = calls.filter((call) =>
        call.args.some((arg: unknown) => /hydrat|#418|#423|#425/i.test(String(arg))),
      );
      expect(hydrationErrors, "hydration errors").to.have.length(0);
    });
  });

  it("falls back to WinXP for an invalid theme cookie", () => {
    cy.setCookie("theme", "bogus");
    cy.request("/").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.contain('data-theme="WinXP"');
    });
    cy.visit("/");
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "WinXP");
  });

  it("moves a theme from localStorage to the cookie once", () => {
    cy.clearCookies();
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("theme", "classicMac");
      },
    });
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
    cy.getCookie("theme").its("value").should("eq", "classicMac");
    cy.window().then((win) => expect(win.localStorage.getItem("theme")).to.be.null);
    cy.request("/").its("body").should("contain", 'data-theme="classicMac"');
  });

  it("keeps the cookie theme when localStorage holds another one", () => {
    cy.setCookie("theme", "Win98");
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("theme", "classicMac");
      },
    });
    // Opening a window proves the page is hydrated, so mount effects (the migration) have run.
    openApp("about");
    windowOfType("about").should("be.visible");
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "Win98");
    cy.getCookie("theme").its("value").should("eq", "Win98");
    // With a valid cookie the old value is never read, so it is left untouched.
    cy.window().then((win) => expect(win.localStorage.getItem("theme")).to.eq("classicMac"));
  });
});
