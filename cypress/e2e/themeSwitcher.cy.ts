import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  barSpace,
  chooseTheme,
  containerOf,
  dragWindow,
  endDrag,
  fullNames,
  grabPoint,
  kindButton,
  kindNames,
  kindOf,
  kinds,
  moveDrag,
  openApp,
  openKind,
  rectOf,
  startButton,
  startDrag,
  themeMenu,
  windowOfType,
  type Kind,
} from "../support/windows";

// Four buttons with a menu of styles each. The looks of every style are in styles.cy.ts.

const { TAB, SPACE, ESC } = Cypress.Keyboard.Keys;
const noMenu = () => themeMenu().should("not.exist");
const option = (theme: ThemeName) => themeMenu().find(`[data-theme-option="${theme}"]`);

/** The logos of styles that the browser has asked for. */
const requestedLogos = (win: Window) => [
  ...new Set(
    win.performance
      .getEntriesByType("resource")
      .map(({ name }) => /\/icons\/(\w+)\/TaskbarLogo\.png/.exec(name)?.[1])
      .filter((folder) => folder !== undefined),
  ),
];

/** The menu is on the screen, clear of both bars, at its button and not over it. */
function expectInPlace(kind: Kind, side: "below" | "above") {
  themeMenu().should(($menu) => {
    const menu = rectOf($menu);
    const panel = $menu.children()[0].getBoundingClientRect();
    const button = rectOf(Cypress.$(`[data-kind="${kind}"]`));
    const { innerWidth, innerHeight } = $menu[0].ownerDocument.defaultView!;

    expect(menu.left, "left").to.be.at.least(0);
    expect(menu.right, "right").to.be.at.most(innerWidth);
    expect(menu.top, "top").to.be.at.least(barSpace);
    expect(menu.bottom, "bottom").to.be.at.most(innerHeight - barSpace);

    const gap = side === "below" ? panel.top - button.bottom : button.top - panel.bottom;
    expect(gap, `gap ${side} the button`).to.be.within(-0.5, 4);
    expect(menu.left, "starts at the button").to.be.at.most(button.right);
    expect(menu.right, "ends after the button").to.be.greaterThan(button.left);
  });
}

describe("Theme switcher", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");
  });

  it("starts with only four buttons, completely in view in every style", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      windowOfType("theme-switcher")
        .should("contain.text", `Current theme: ${fullNames[theme]}`)
        .find(".window-title-bar + div")
        .should(([content]) => {
          const buttons = [...content.querySelectorAll<HTMLElement>("button")];
          const names = buttons.map((button) => button.textContent);
          expect(names, theme).to.deep.eq(["Windows", "Mac", "Linux", "Various"]);

          const view = content.getBoundingClientRect();
          for (const button of buttons) {
            const { left, right, top, bottom } = button.getBoundingClientRect();
            const inside =
              left >= view.left && right <= view.right && top >= view.top && bottom <= view.bottom;
            expect(inside, `${theme}: ${button.textContent} is in view`).to.eq(true);
          }
          expect(content.scrollHeight, `${theme} height`).to.be.at.most(content.clientHeight);
          expect(content.scrollWidth, `${theme} width`).to.be.at.most(content.clientWidth);
        });
      noMenu();
    });
    logFlowMetric("Theme switcher: four buttons", start);
  });

  it("shows the styles of a kind from old to new, with full names and years", () => {
    const start = performance.now();
    const shown: string[] = [];

    kindNames.forEach((kind) => {
      openKind(kind);
      cy.get('[data-cy="theme-option"]').should(($options) => {
        const lines = [...$options].map(({ dataset, children }) => [
          dataset.themeOption,
          children[2].textContent,
          children[3].textContent,
        ]);
        expect(lines, kind).to.deep.eq(
          kinds[kind].styles.map(([style, year]) => [style, fullNames[style], String(year)]),
        );
      });
      cy.get<HTMLElement>('[data-cy="theme-option"]').then(($options) => {
        shown.push(...[...$options].map(({ dataset }) => dataset.themeOption!));
      });
    });
    cy.then(() => expect(shown).to.have.members([...themeNames]));
    logFlowMetric("Theme switcher: styles of a kind", start);
  });

  it("gives every style with two presses and marks it", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      const kind = kindOf(theme);
      // Two presses: `chooseTheme` presses the kind and the style.
      chooseTheme(theme);
      noMenu();
      windowOfType("theme-switcher").should("contain.text", `Current theme: ${fullNames[theme]}`);
      cy.get('[data-cy="tray"]').should("have.text", fullNames[theme]);

      openKind(kind);
      themeMenu().should(($menu) => {
        const chosen = [...$menu.find('[aria-pressed="true"], :has(> * > [data-glyph="check"])')];
        expect(
          chosen.map((line) => line.dataset.themeOption),
          "marked",
        ).to.deep.eq([theme]);
        expect($menu.find('[data-glyph="check"]')).to.have.length(1);

        const logos = [...$menu.find('[data-cy="theme-logo"]')] as HTMLImageElement[];
        expect(new Set(logos.map(({ src }) => src)).size).to.eq(kinds[kind].styles.length);
        for (const logo of logos) expect(logo.naturalWidth, logo.src).to.be.greaterThan(0);
      });
      kindButton(kind).click();
    });
    logFlowMetric("Theme switcher: choose every style", start);
  });

  it("closes a menu in every way without changing the style", () => {
    const start = performance.now();
    const ways: Record<string, () => void> = {
      "the same button": () => kindButton("windows").click(),
      "a press on another window": () => windowOfType("contact").find("p, label").first().click(),
      Escape: () => cy.press(ESC),
      "the start menu": () => {
        startButton().click();
        cy.get('[data-cy="start-menu"]').should("be.visible");
      },
      "another size of the browser window": () => cy.viewport(1200, 720),
    };

    Object.values(ways).forEach((close) => {
      openKind("windows");
      close();
      noMenu();
    });

    // The other way around: a menu of a kind closes the start menu.
    startButton().click();
    cy.get('[data-cy="start-menu"]').should("be.visible");
    openKind("linux");
    cy.get('[data-cy="start-menu"]').should("not.exist");

    openKind("macintosh");
    themeMenu().should("have.length", 1);
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "WinXP");
    logFlowMetric("Theme switcher: close a menu", start);
  });

  it("closes a menu when its window is dragged, minimized or closed", () => {
    const start = performance.now();
    openKind("windows");
    windowOfType("theme-switcher").then(($window) => {
      const from = grabPoint($window);
      const to = { x: from.x + 60, y: from.y + 40 };
      startDrag(from);
      moveDrag(to);
      noMenu();
      endDrag(to);
    });
    noMenu();

    openKind("windows");
    windowOfType("theme-switcher").find('[data-cy="window-minimize"]').click();
    noMenu();
    openApp("theme-switcher");
    windowOfType("theme-switcher").should("be.visible");
    noMenu();

    openKind("windows");
    windowOfType("theme-switcher").find('[data-cy="window-close"]').click();
    noMenu();
    openApp("theme-switcher");
    windowOfType("theme-switcher").should("be.visible");
    noMenu();
    logFlowMetric("Theme switcher: menu and window", start);
  });

  it("keeps the menu on the screen and at its button near every edge", () => {
    const start = performance.now();
    // Bars at the bottom and at the top, and styles with space around their menu.
    (["WinXP", "macYosemite", "ubuntu2404", "chromeOs"] as const).forEach((theme) => {
      chooseTheme(theme);
      containerOf("theme-switcher").then(($before) => {
        openKind("windows");
        expectInPlace("windows", "below");
        // Opening a menu changes nothing about the window.
        containerOf("theme-switcher").should(($after) => {
          expect(rectOf($after).toJSON()).to.deep.eq(rectOf($before).toJSON());
        });
      });

      dragWindow("theme-switcher", -900, 0);
      openKind("linux");
      expectInPlace("linux", "below");
      kindButton("linux").then(($linux) => {
        const left = Math.max(0, rectOf($linux).left);
        themeMenu().should(($menu) => expect(rectOf($menu).left).to.be.closeTo(left, 1));
      });

      dragWindow("theme-switcher", 2000, 0);
      openKind("windows");
      expectInPlace("windows", "below");
      themeMenu().should(($menu) => expect(rectOf($menu).right).to.be.closeTo(1280, 1));

      dragWindow("theme-switcher", -500, 420);
      openKind("windows");
      expectInPlace("windows", "above");
      kindButton("windows").click();
      dragWindow("theme-switcher", -300, -900);
    });
    logFlowMetric("Theme switcher: menu near the edges", start);
  });

  it("scrolls the menu in a low browser window and shows the chosen style", () => {
    const start = performance.now();
    chooseTheme("chromeOs");
    cy.viewport(1280, 440);
    openKind("other");
    expectInPlace("other", "below");

    option("chromeOs").should(($line) => {
      const list = $line.parent()[0];
      const view = list.getBoundingClientRect();
      const line = rectOf($line);
      expect(list.scrollHeight, "the list scrolls").to.be.greaterThan(list.clientHeight);
      expect(line.top, "top of the line").to.be.at.least(view.top - 1);
      expect(line.bottom, "bottom of the line").to.be.at.most(view.bottom + 1);
    });

    // The first style is out of view now, and can still be reached.
    option("amiga").click();
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "amiga");
    logFlowMetric("Theme switcher: low browser window", start);
  });

  it("asks for the logos of the styles only when their menu opens", () => {
    const start = performance.now();
    cy.get<HTMLImageElement>('[data-cy="kind-logo"], [data-cy="start-button"] img').should(
      ($logos) => {
        expect($logos).to.have.length(5);
        for (const logo of $logos) expect(logo.naturalWidth, logo.src).to.be.greaterThan(0);
      },
    );
    cy.window().should((win) => expect(requestedLogos(win)).to.deep.eq(["WinXP"]));

    openKind("linux");
    cy.window().should((win) => {
      expect(requestedLogos(win)).to.have.members([
        "WinXP",
        ...kinds.linux.styles.map(([style]) => style),
      ]);
    });
    logFlowMetric("Theme switcher: requested logos", start);
  });

  it("chooses a style of another kind with only the keyboard", () => {
    const start = performance.now();
    kindButton("windows").focus();
    cy.press(TAB);
    kindButton("macintosh").should("have.focus");
    cy.press(SPACE);
    themeMenu().should("be.visible");
    kindButton("macintosh").should("have.focus").and("have.attr", "aria-expanded", "true");

    cy.press(TAB);
    option("macSystem1").should("have.focus");
    cy.press(TAB);
    option("classicMac").should("have.focus");
    cy.press(SPACE);
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
    noMenu();
    kindButton("macintosh").should("have.focus");

    cy.press(SPACE);
    cy.press(TAB);
    option("macSystem1").should("have.focus");
    cy.press(ESC);
    noMenu();
    kindButton("macintosh").should("have.focus");
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
    logFlowMetric("Theme switcher: keyboard", start);
  });

  it("keeps the style after a reload, and opens again without a menu", () => {
    const start = performance.now();
    chooseTheme("classicMac");
    openKind("macintosh");
    cy.reload();
    cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
    windowOfType("theme-switcher").should("contain.text", "Current theme: Mac OS 8");
    cy.get('[data-cy="theme-kind"]').should("have.length", 4);
    noMenu();

    windowOfType("theme-switcher").find('[data-cy="window-close"]').click();
    windowOfType("theme-switcher").should("not.exist");
    openApp("theme-switcher");
    windowOfType("theme-switcher").should("have.attr", "data-active", "true");
    noMenu();
    logFlowMetric("Theme switcher: reload", start);
  });

  (["cookie", "localStorage"] as const).forEach((place) => {
    it(`gives WinXP to a visitor with a debug theme saved in the ${place}`, () => {
      const start = performance.now();
      if (place === "cookie") cy.setCookie("theme", "debug");
      cy.request("/").its("body").should("contain", 'data-theme="WinXP"');
      cy.visit("/", {
        onBeforeLoad(win) {
          if (place === "localStorage") win.localStorage.setItem("theme", "debug");
          cy.spy(win.console, "error").as("consoleError");
        },
      });

      windowOfType("theme-switcher").should("contain.text", "Current theme: Windows XP");
      cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "WinXP");
      cy.get("@consoleError").should("not.have.been.called");

      chooseTheme("Win98");
      cy.reload();
      cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "Win98");
      logFlowMetric(`Theme switcher: saved debug theme (${place})`, start);
    });
  });
});
