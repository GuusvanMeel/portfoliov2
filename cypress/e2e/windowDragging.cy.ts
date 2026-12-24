import { themeNames } from "../../features/theme/themeNames";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  chooseTheme,
  containerOf,
  dragWindow,
  endDrag,
  grabPoint,
  moveDrag,
  openApp,
  rectOf,
  startDrag,
  taskbarEntryFor,
  visibleShare,
  windowOfType,
  zIndexOf,
} from "../support/windows";

// Dragging windows as visitors experience it. The contact window (360 x 500) is open at the start.
const far = 3000;
const ghost = '[data-cy="window-ghost"]';

const expectNear = (actual: number, expected: number, label: string) =>
  expect(actual, label).to.be.closeTo(expected, 1);

function expectPosition(type: string, left: number, top: number) {
  containerOf(type).should(($container) => {
    expectNear(rectOf($container).left, left, "left");
    expectNear(rectOf($container).top, top, "top");
  });
}

/** Half of the window is visible, and its title bar is fully above the taskbar. */
function expectAtLimit(type: string) {
  containerOf(type).should(($container) => {
    expect(visibleShare($container), "visible share").to.be.closeTo(0.5, 0.005);
    const bar = $container.find(".window-title-bar")[0].getBoundingClientRect();
    const taskbar = Cypress.$('[data-cy="taskbar"]')[0].getBoundingClientRect();
    expect(bar.top, "title bar top").to.be.at.least(0);
    expect(bar.bottom, "title bar bottom").to.be.at.most(taskbar.top + 0.5);
  });
}

function expectPageNotLarger() {
  cy.document().then(({ documentElement: page }) => {
    expect(page.scrollWidth, "page width").to.eq(page.clientWidth);
    expect(page.scrollHeight, "page height").to.eq(page.clientHeight);
  });
}

/** One drag back to a place where the whole window fits. */
function expectOneDragBack(type: string) {
  containerOf(type).then(($container) => {
    const { left, top } = rectOf($container);
    dragWindow(type, 500 - left, 100 - top);
  });
  expectPosition(type, 500, 100);
  containerOf(type).should(($container) => expect(visibleShare($container)).to.eq(1));
}

describe("Window dragging", () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit("/");
    windowOfType("contact").should("be.visible");
  });

  describe("limits", () => {
    it("keeps at least half of a window visible at every edge", () => {
      const start = performance.now();

      for (const [x, y] of [
        [-far, 0],
        [far, 0],
        [0, far],
      ]) {
        dragWindow("contact", x, y);
        expectAtLimit("contact");
        expectPageNotLarger();
        expectOneDragBack("contact");
      }

      dragWindow("contact", 0, -far);
      expectPosition("contact", 500, 0);
      logFlowMetric("Desktop: drag to every edge", start);
    });

    it("keeps at least half of a window visible in a lower corner", () => {
      const start = performance.now();

      for (const x of [-far, far]) {
        dragWindow("contact", x, far);
        expectAtLimit("contact");
        expectPageNotLarger();
        expectOneDragBack("contact");
      }

      // Partly sideways and far down: the total area counts, not half per direction.
      dragWindow("contact", 1170 - 500, far);
      expectAtLimit("contact");
      containerOf("contact").should(($container) => {
        expectNear(rectOf($container).left, 1170, "left");
      });
      logFlowMetric("Desktop: drag to a corner", start);
    });

    it("does not scroll the desktop to a field that is off screen", () => {
      const start = performance.now();
      dragWindow("contact", 0, far);
      expectAtLimit("contact");

      windowOfType("contact")
        .find('button[type="submit"]')
        .then(($send) => {
          expect(rectOf($send).bottom, "send button is off screen").to.be.greaterThan(900);
          $send[0].focus();
          expect($send[0].ownerDocument.activeElement).to.eq($send[0]);
        });

      cy.document().then((page) => {
        for (const element of [
          page.documentElement,
          page.body,
          page.querySelector("main")!,
          page.querySelector('[data-cy="desktop"]')!,
          page.querySelector('[data-cy="window-layer"]')!,
        ]) {
          expect([element.scrollLeft, element.scrollTop], element.tagName).to.deep.eq([0, 0]);
        }
        expect(rectOf(Cypress.$('[data-cy="taskbar"]')).bottom, "taskbar bottom").to.eq(900);
      });
      logFlowMetric("Desktop: focus off screen", start);
    });

    it("moves windows back when the browser gets smaller", () => {
      const start = performance.now();
      dragWindow("contact", far, 0);
      expectAtLimit("contact");

      cy.viewport(900, 700);
      expectAtLimit("contact");

      dragWindow("contact", -300, 0);
      expectPosition("contact", 900 - 180 - 300, 40);
      logFlowMetric("Desktop: smaller browser", start);
    });
  });

  describe("grabbing", () => {
    it("drags from the title, the empty title bar and the gap between the buttons", () => {
      const start = performance.now();
      const points: [string, ($window: JQuery<HTMLElement>) => { x: number; y: number }][] = [
        [
          "title",
          ($window) => {
            const title = rectOf($window.find(".window-title-bar span"));
            return { x: title.left + 4, y: title.top + title.height / 2 };
          },
        ],
        ["empty bar", grabPoint],
        [
          "gap between the buttons",
          ($window) => {
            const minimize = rectOf($window.find('[data-cy="window-minimize"]'));
            const close = rectOf($window.find('[data-cy="window-close"]'));
            return { x: (minimize.right + close.left) / 2, y: minimize.top + 10 };
          },
        ],
      ];

      points.forEach(([name, pointIn]) => {
        cy.log(`drag from the ${name}`);
        windowOfType("contact").then(($window) => {
          const from = pointIn($window);
          const { left, top } = rectOf($window);
          const to = { x: from.x - 120, y: from.y + 60 };

          startDrag(from);
          moveDrag(to);
          // The grabbed point is still under the pointer, before and after the release.
          expectPosition("contact", left - 120, top + 60);
          endDrag(to);
          expectPosition("contact", left - 120, top + 60);
        });
      });
      logFlowMetric("Desktop: drag by the title bar", start);
    });

    it("does not drag from the buttons or the content, and the buttons keep working", () => {
      const start = performance.now();
      openApp("about");

      windowOfType("about").then(($window) => {
        const { left, top } = rectOf($window);

        for (const selector of [
          '[data-cy="window-minimize"]',
          '[data-cy="window-close"]',
          ".window-title-bar + div",
        ]) {
          const target = rectOf($window.find(selector));
          const from = { x: target.left + target.width / 2, y: target.top + target.height / 2 };

          startDrag(from);
          moveDrag({ x: from.x + 150, y: from.y + 150 });
          cy.get("[data-dragging]").should("not.exist");
          endDrag({ x: from.x + 150, y: from.y + 150 });
          expectPosition("about", left, top);
        }
      });

      // The keyboard is covered in DraggableWindow.test.tsx, which sends real key presses.
      windowOfType("about").find('[data-cy="window-minimize"]').click();
      windowOfType("about").should("not.exist");
      cy.get('[data-cy="taskbar-entry"]').should("have.length", 3);

      windowOfType("contact").find('[data-cy="window-close"]').click();
      windowOfType("contact").should("not.exist");
      logFlowMetric("Desktop: refuse a drag", start);
    });

    it("brings a dragged window to the front", () => {
      const start = performance.now();
      openApp("about");
      windowOfType("about").should("be.visible");
      taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "false");

      dragWindow("contact", -100, 50, { release: false });
      taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "true");
      windowOfType("contact").then(($contact) => {
        windowOfType("about").then(($about) => {
          expect(zIndexOf($contact)).to.be.greaterThan(zIndexOf($about));
        });
      });
      logFlowMetric("Desktop: drag to the front", start);
    });
  });

  describe("ghost", () => {
    (["Win98", "classicMac"] as const).forEach((theme) => {
      it(`drags an outline and leaves the window in place in ${theme}`, () => {
        const start = performance.now();
        chooseTheme(theme);
        openApp("about");
        cy.get(ghost).should("not.exist");

        containerOf("contact").then(($contact) => {
          const before = rectOf($contact);
          const opacity = $contact.css("opacity");
          const about = rectOf(Cypress.$('[data-window-type="about"]'));

          dragWindow("contact", about.left - before.left, 30, { release: false });

          cy.get(ghost)
            .should("have.length", 1)
            .and("be.empty")
            .and(($ghost) => {
              const outline = rectOf($ghost);
              expectNear(outline.left, about.left, "outline left");
              expectNear(outline.top, before.top + 30, "outline top");
              expectNear(outline.width, before.width, "outline width");
              expectNear(outline.height, before.height, "outline height");
              expect($ghost.css("border-top-width"), "border").to.eq("2px");
              expect($ghost.css("background-color"), "background").to.eq("rgba(0, 0, 0, 0)");

              // The outline ignores the pointer, so the stacking order is checked by number.
              const zIndex = Number($ghost.css("z-index"));
              Cypress.$('[data-cy="draggable-window"]').each((_index, element) => {
                expect(zIndex).to.be.greaterThan(Number(Cypress.$(element).css("z-index")));
              });
              expect(zIndex).to.be.lessThan(
                Number(Cypress.$('[data-cy="taskbar"]').css("z-index")),
              );
            });

          expectPosition("contact", before.left, before.top);
          containerOf("contact").should("have.css", "opacity", opacity);

          endDrag({ x: 0, y: 0 });
          cy.get(ghost).should("not.exist");
          expectPosition("contact", about.left, before.top + 30);
        });
        logFlowMetric(`Desktop: drag an outline (${theme})`, start);
      });
    });

    it("drags a see-through window in WinXP", () => {
      const start = performance.now();
      openApp("about");
      containerOf("contact").should("have.css", "opacity", "1");

      containerOf("contact").then(($contact) => {
        const { left, top } = rectOf($contact);
        dragWindow("contact", -200, 50, { release: false });

        containerOf("contact").should(($dragged) => {
          expect(Number($dragged.css("opacity")), "opacity").to.be.within(0.3, 0.9);
        });
        expectPosition("contact", left - 200, top + 50);
        containerOf("about").should("have.css", "opacity", "1");
        cy.get("[data-dragging]").should("have.length", 1);
        cy.get(ghost).should("not.exist");
      });

      endDrag({ x: 0, y: 0 });
      containerOf("contact").should("have.css", "opacity", "1");
      cy.get("[data-dragging]").should("not.exist");
      logFlowMetric("Desktop: drag a see-through window", start);
    });

    it("shows no ghost for a click on the title bar", () => {
      const start = performance.now();
      chooseTheme("Win98");

      windowOfType("contact").then(($window) => {
        const { left, top } = rectOf($window);
        const at = grabPoint($window);

        startDrag(at);
        moveDrag(at);
        // Focus is set by the same press, so the press has been handled when this is true.
        taskbarEntryFor("Contact-startup").should("have.attr", "data-active", "true");
        cy.get(ghost).should("not.exist");
        cy.get("[data-dragging]").should("not.exist");
        endDrag(at);
        expectPosition("contact", left, top);
      });
      logFlowMetric("Desktop: click a title bar", start);
    });

    it("keeps windows in place when the theme changes", () => {
      const start = performance.now();
      dragWindow("contact", -400, 120);
      expectPosition("contact", 640, 160);

      containerOf("contact").then(($contact) => {
        const { left, top } = rectOf($contact);

        // The place on the desktop stays the same; a bar at the top moves the whole desktop down.
        for (const theme of [...themeNames, "WinXP"]) {
          chooseTheme(theme);
          cy.get('[data-cy="window-layer"]').then(($layer) => {
            expectPosition("contact", left, top + rectOf($layer).top);
          });
        }
      });
      logFlowMetric("Desktop: theme keeps positions", start);
    });
  });

  describe("minimize and restore", () => {
    const minimize = () =>
      windowOfType("contact").find('[data-cy="window-minimize"]').click({ scrollBehavior: false });
    const restore = () => taskbarEntryFor("Contact-startup").find("button").first().click();

    it("restores a minimized window where it was", () => {
      const start = performance.now();
      openApp("about");
      dragWindow("contact", -500, 130);
      expectPosition("contact", 1440 - 360 - 40 - 500, 170);

      minimize();
      windowOfType("contact").should("not.exist");
      restore();

      expectPosition("contact", 1440 - 360 - 40 - 500, 170);
      windowOfType("contact").then(($contact) => {
        windowOfType("about").then(($about) => {
          expect(zIndexOf($contact)).to.be.greaterThan(zIndexOf($about));
        });
      });
      logFlowMetric("Desktop: restore in place", start);
    });

    it("restores a minimized window within a smaller browser", () => {
      const start = performance.now();
      dragWindow("contact", 0, 200);
      expectPosition("contact", 1040, 240);

      minimize();
      windowOfType("contact").should("not.exist");
      cy.viewport(900, 700);
      restore();

      expectAtLimit("contact");
      logFlowMetric("Desktop: restore in a smaller browser", start);
    });

    it("opens a closed window at its starting position", () => {
      const start = performance.now();
      dragWindow("contact", -500, 130);
      expectPosition("contact", 540, 170);

      windowOfType("contact").find('[data-cy="window-close"]').click();
      windowOfType("contact").should("not.exist");
      openApp("contact");

      expectPosition("contact", 1040, 40);
      logFlowMetric("Desktop: reopen a window", start);
    });
  });
});
