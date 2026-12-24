import { themeNames } from "../../features/theme/themeNames";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  chooseTheme,
  containerOf,
  dragWindow,
  fullNames,
  menuItem,
  openApp,
  rectOf,
  startButton,
  taskbarEntryFor,
  windowOfType,
  zIndexOf,
} from "../support/windows";

// The start menu, the windows that are open after loading and the themes, as visitors see them.
const apps = ["theme-switcher", "about", "contact"] as const;

const visitDesktop = (width: number, height: number) => {
  cy.viewport(width, height);
  cy.visit("/");
  windowOfType("theme-switcher").should("be.visible");
  windowOfType("contact").should("be.visible");
};

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** No two of these windows overlap, they are fully on screen and no project icon is covered. */
function expectApart(types: string[]) {
  cy.get('[data-cy="window-layer"]').should(($layer) => {
    const layer = rectOf($layer);
    const rects = types.map((type) =>
      rectOf(Cypress.$(`[data-window-type="${type}"]`).closest('[data-cy="draggable-window"]')),
    );
    const icons = [...Cypress.$('[data-cy="desktop-icon"]')].map((icon) =>
      icon.getBoundingClientRect(),
    );
    expect(icons.length, "project icons").to.be.greaterThan(0);

    rects.forEach((rect, index) => {
      expect(rect.left, `${types[index]} left`).to.be.at.least(layer.left);
      expect(rect.right, `${types[index]} right`).to.be.at.most(layer.right);
      expect(rect.bottom, `${types[index]} bottom`).to.be.at.most(layer.bottom);

      for (const other of [...rects.slice(index + 1), ...icons]) {
        expect(overlaps(rect, other), `${types[index]} covers something`).to.eq(false);
      }
    });
  });
}

const expectActive = (type: string) =>
  windowOfType(type)
    .should("have.length", 1)
    .invoke("attr", "data-window-id")
    .then((id) => {
      taskbarEntryFor(String(id)).should("have.attr", "data-active", "true");
      cy.get('[data-cy="taskbar-entry"][data-active="true"]').should("have.length", 1);
    });

const expectInFrontOf = (front: string, back: string) =>
  windowOfType(front).then(($front) => {
    windowOfType(back).then(($back) => {
      expect(zIndexOf($front)).to.be.greaterThan(zIndexOf($back));
    });
  });

describe("Start menu", () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
    visitDesktop(1440, 900);
  });

  describe("opening apps", () => {
    it("opens each app from the menu in front", () => {
      const start = performance.now();
      cy.get('[data-cy="window-close"]').first().click();
      cy.get('[data-cy="window-close"]').first().click();
      cy.get('[data-cy="window"]').should("not.exist");

      apps.forEach((app, index) => {
        openApp(app);
        cy.get('[data-cy="start-menu"]').should("not.exist");
        cy.get('[data-cy="window"]').should("have.length", index + 1);
        windowOfType(app).should("be.visible");
        expectActive(app);
        if (index > 0) expectInFrontOf(app, apps[index - 1]);
      });
      logFlowMetric("Desktop: open every app from the menu", start);
    });

    it("brings an app that is behind another window forward", () => {
      const start = performance.now();
      dragWindow("contact", -150, 60);
      openApp("about");
      expectInFrontOf("about", "contact");

      containerOf("contact").then(($before) => {
        const { left, top } = rectOf($before);
        openApp("contact");

        expectActive("contact");
        expectInFrontOf("contact", "about");
        windowOfType("contact").should("have.attr", "data-window-id", "Contact-startup");
        containerOf("contact").should(($after) => {
          expect(rectOf($after).left).to.be.closeTo(left, 1);
          expect(rectOf($after).top).to.be.closeTo(top, 1);
        });
      });
      cy.get('[data-cy="taskbar-entry"]').should("have.length", 3);
      logFlowMetric("Desktop: bring an app forward from the menu", start);
    });

    it("restores a minimized app in its own place", () => {
      const start = performance.now();
      dragWindow("contact", -300, 60);

      containerOf("contact").then(($before) => {
        const { left, top } = rectOf($before);
        windowOfType("contact").find('[data-cy="window-minimize"]').click();
        windowOfType("contact").should("not.exist");
        openApp("contact");

        expectActive("contact");
        windowOfType("contact").should("have.attr", "data-window-id", "Contact-startup");
        containerOf("contact").should(($after) => {
          expect(rectOf($after).left).to.be.closeTo(left, 1);
          expect(rectOf($after).top).to.be.closeTo(top, 1);
        });
      });
      cy.get('[data-cy="taskbar-entry"]').should("have.length", 2);
      logFlowMetric("Desktop: restore an app from the menu", start);
    });

    it("opens one window for ten choices of the same app", () => {
      const start = performance.now();
      for (let i = 0; i < 10; i += 1) openApp("about");

      expectActive("about");
      cy.get('[data-cy="taskbar-entry"]').should("have.length", 3);
      logFlowMetric("Desktop: choose an app ten times", start);
    });
  });

  describe("keyboard", () => {
    // Enter is covered in StartMenu.test.tsx: `cy.press` sends it without activating a button.
    const { TAB, SPACE, ESC } = Cypress.Keyboard.Keys;

    it("opens an app with only the keyboard", () => {
      const start = performance.now();
      startButton().focus();
      cy.press(SPACE);
      cy.get('[data-cy="start-menu"]').should("be.visible");
      cy.press(TAB);
      menuItem("theme-switcher").should("have.focus");
      cy.press(TAB);
      menuItem("about").should("have.focus");
      cy.press(SPACE);

      expectActive("about");
      cy.get('[data-cy="start-menu"]').should("not.exist");
      startButton().should("have.focus");
      logFlowMetric("Desktop: open an app with the keyboard", start);
    });

    it("closes the menu with Escape", () => {
      const start = performance.now();
      startButton().focus();
      cy.press(SPACE);
      cy.press(TAB);
      menuItem("theme-switcher").should("have.focus");
      cy.press(ESC);

      cy.get('[data-cy="start-menu"]').should("not.exist");
      startButton().should("have.focus");
      logFlowMetric("Desktop: close the menu with Escape", start);
    });
  });

  describe("desktop", () => {
    it("shows only project icons on the desktop", () => {
      const start = performance.now();
      themeNames.forEach((theme) => {
        chooseTheme(theme);
        cy.get('[data-cy="desktop-icon"]').should(($icons) => {
          for (const icon of $icons) {
            expect(icon.dataset.iconId).to.match(/^project-/);
          }
          // A bar at the top of the screen pushes the icons down, and nothing else does.
          const bar = Cypress.$('[data-cy="taskbar"]')[0].getBoundingClientRect();
          const { left, top } = $icons[0].getBoundingClientRect();
          expect([left, top], "first icon").to.deep.eq([0, bar.top === 0 ? bar.bottom : 0]);
        });
        cy.get('[data-cy="theme-option"]').each(($option) => {
          expect($option.closest('[data-window-type="theme-switcher"]')).to.have.length(1);
        });
      });
      logFlowMetric("Desktop: only project icons", start);
    });
  });

  describe("icons", () => {
    const iconAddress = ($icon: JQuery<HTMLElement>) => $icon.attr("src") ?? "";

    it("shows a loaded icon for every item in every theme", () => {
      const start = performance.now();
      const addresses: string[] = [];

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        startButton().click();
        cy.get('[data-cy="start-menu-item"] [data-cy="theme-icon"]').should("have.length", 4);
        cy.get('[data-cy="start-button"], [data-cy="start-menu-item"]')
          .find('[data-cy="theme-icon"]')
          .should(($icons) => {
            expect($icons).to.have.length(5);
            for (const icon of $icons as JQuery<HTMLImageElement>) {
              expect(icon.naturalWidth, `${theme} ${icon.dataset.icon}`).to.be.greaterThan(0);
            }
          })
          .each(($icon) => {
            addresses.push(iconAddress($icon));
          });
        startButton().click();
      });

      cy.then(() => {
        expect(addresses).to.have.length(5 * themeNames.length);
        expect(new Set(addresses).size, "different icons").to.eq(addresses.length);
      });
      logFlowMetric("Desktop: icons of every theme", start);
    });

    it("shows the same icon in the taskbar as in the menu, also after a theme change", () => {
      const start = performance.now();
      openApp("about");

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        startButton().click();
        apps.forEach((app) => {
          menuItem(app)
            .find('[data-cy="theme-icon"]')
            .then(($icon) => {
              cy.get(`[data-cy="taskbar-entry"] [data-icon="${app}"]`).should(($entry) => {
                expect(iconAddress($entry), `${theme} ${app}`).to.eq(iconAddress($icon));
              });
            });
        });
        startButton().click();
      });
      logFlowMetric("Desktop: icons in the taskbar", start);
    });
  });

  describe("startup", () => {
    it("starts with the theme switcher in front and Contact next to it", () => {
      const start = performance.now();
      visitDesktop(1280, 720);

      expectActive("theme-switcher");
      expectInFrontOf("theme-switcher", "contact");
      expectApart(["theme-switcher", "contact"]);
      logFlowMetric("Desktop: startup windows", start);
    });

    it("opens About me next to both startup windows", () => {
      const start = performance.now();
      visitDesktop(1280, 720);
      openApp("about");

      expectApart(["theme-switcher", "about", "contact"]);
      containerOf("about").should(($about) => {
        const { left, right } = rectOf($about);
        expect((left + right) / 2, "middle of About me").to.be.greaterThan(640);
      });
      logFlowMetric("Desktop: About me next to the startup windows", start);
    });

    it("keeps the theme switcher in front in a small browser window", () => {
      const start = performance.now();
      visitDesktop(700, 600);

      expectActive("theme-switcher");
      containerOf("theme-switcher").then(($switcher) => {
        const { right, top } = rectOf($switcher);
        cy.document().then((page) => {
          const onTop = page.elementFromPoint(right - 20, top + 60);
          expect(onTop?.closest("[data-window-type]")?.getAttribute("data-window-type")).to.eq(
            "theme-switcher",
          );
        });
        containerOf("contact").then(($contact) => {
          expect(overlaps(rectOf($switcher), rectOf($contact)), "windows overlap").to.eq(true);
        });
      });
      logFlowMetric("Desktop: startup in a small browser", start);
    });
  });

  describe("themes", () => {
    it("offers every theme, and they fit in the window", () => {
      const start = performance.now();
      windowOfType("theme-switcher")
        .find('[data-cy="theme-option"]')
        .then(($options) => {
          expect([...$options].map((option) => option.textContent)).to.deep.eq(
            themeNames.map((theme) => fullNames[theme]),
          );
        });

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        windowOfType("theme-switcher")
          .should("contain.text", `Current theme: ${fullNames[theme]}`)
          .find(".window-title-bar + div")
          .should(([content]) => {
            expect(content.scrollHeight, `${theme} height`).to.be.at.most(content.clientHeight);
            expect(content.scrollWidth, `${theme} width`).to.be.at.most(content.clientWidth);
          });
      });
      logFlowMetric("Desktop: every theme", start);
    });

    it("shows the logo and the full name of every theme and marks the chosen one", () => {
      const start = performance.now();

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        cy.get('[data-cy="tray"]').should("have.text", fullNames[theme]);
        cy.get('[data-cy="theme-option"][aria-pressed="true"]')
          .should("have.length", 1)
          .and("have.attr", "data-theme-option", theme);

        cy.get<HTMLImageElement>('[data-cy="theme-option"] [data-cy="theme-logo"]').should(
          ($logos) => {
            const logos = [...$logos];
            expect(new Set(logos.map((logo) => logo.src)).size, "logos").to.eq(themeNames.length);
            for (const logo of logos) expect(logo.naturalWidth, logo.src).to.be.greaterThan(0);
          },
        );
      });
      logFlowMetric("Desktop: logos of every theme", start);
    });

    it("keeps space between the tiles of the themes", () => {
      const start = performance.now();
      const smallestGap = 8;

      themeNames.forEach((theme) => {
        chooseTheme(theme);
        cy.get('[data-cy="theme-option"]').should(($options) => {
          const tiles = [...$options].map((option) => option.getBoundingClientRect());
          tiles.forEach((one, index) => {
            for (const two of tiles.slice(index + 1)) {
              const across = Math.max(two.left - one.right, one.left - two.right);
              const down = Math.max(two.top - one.bottom, one.top - two.bottom);
              expect(Math.max(across, down), `${theme} gap`).to.be.at.least(smallestGap);
            }
          });
        });
      });
      logFlowMetric("Desktop: tiles of every theme", start);
    });

    it("opens the theme switcher again after a reload and after closing it", () => {
      const start = performance.now();
      chooseTheme("classicMac");
      windowOfType("theme-switcher").find('[data-cy="window-close"]').click();
      windowOfType("theme-switcher").should("not.exist");
      openApp("theme-switcher");
      expectActive("theme-switcher");

      windowOfType("theme-switcher").find('[data-cy="window-close"]').click();
      cy.reload();
      cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", "classicMac");
      expectActive("theme-switcher");
      logFlowMetric("Desktop: reopen the theme switcher", start);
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
        logFlowMetric(`Desktop: saved debug theme (${place})`, start);
      });
    });
  });
});
