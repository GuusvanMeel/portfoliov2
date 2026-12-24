import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { expectReadable } from "../support/contrast";
import { logFlowMetric } from "../support/logFlowMetric";
import { chooseTheme, rectOf, startButton, windowOfType } from "../support/windows";

// What makes each style look like its original (docs/style-core.md). These tests never write data.

type Arrangement = {
  bar: "top" | "bottom";
  closeButton: "left" | "right";
  minimizeButton: "left" | "right";
  title: "left" | "middle";
};

/** From the reference sheets, not from the definitions. */
const originals: Record<ThemeName, Arrangement> = {
  Win98: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  WinXP: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win7: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  classicMac: { bar: "top", closeButton: "left", minimizeButton: "right", title: "middle" },
  macOSX: { bar: "top", closeButton: "left", minimizeButton: "left", title: "middle" },
};

const titleBarOf = (type: string) => windowOfType(type).find(".window-title-bar");
const middleOf = ({ left, right }: DOMRect) => (left + right) / 2;

/** Everything that is painted for a title bar and its text. */
function lookOf($bar: JQuery<HTMLElement>) {
  const bar = getComputedStyle($bar[0]);
  const title = getComputedStyle($bar.find("span")[0]);
  return [bar.backgroundImage, bar.backgroundColor, title.color, title.backgroundColor].join("|");
}

describe("Styles", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.clearCookies();
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");
  });

  it("makes only the window in front look active", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      titleBarOf("theme-switcher").then(($front) => {
        titleBarOf("contact").then(($back) => {
          const active = lookOf($front);
          const inactive = lookOf($back);
          expect(active, `${theme}: active and inactive`).not.to.eq(inactive);

          titleBarOf("contact").click();
          titleBarOf("contact").should(($bar) => expect(lookOf($bar), theme).to.eq(active));
          titleBarOf("theme-switcher").should(($bar) =>
            expect(lookOf($bar), theme).to.eq(inactive),
          );
        });
      });
    });
    logFlowMetric("Styles: active window", start);
  });

  it("puts the bar, the menu and the title bar parts where the original has them", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      const original = originals[theme];
      chooseTheme(theme);

      cy.get('[data-cy="window-layer"]').then(($layer) => {
        cy.get('[data-cy="taskbar"]').should(($bar) => {
          const bar = rectOf($bar);
          const layer = rectOf($layer);
          expect(bar.top, `${theme} bar`).to.eq(original.bar === "top" ? 0 : 720 - bar.height);
          expect(bar.height + layer.height, `${theme} fills the screen`).to.eq(720);
          expect(layer.top, `${theme} windows`).to.eq(original.bar === "top" ? bar.height : 0);
        });

        startButton().click();
        // The menu touches the button, which lies a few pixels inside the bar.
        cy.get('[data-cy="start-menu"]').should(($menu) => {
          const menu = rectOf($menu);
          const layer = rectOf($layer);
          expect(menu.top, `${theme} menu top`).to.be.at.least(layer.top - 5);
          expect(menu.bottom, `${theme} menu bottom`).to.be.at.most(layer.bottom + 5);
        });
        startButton().click();
      });

      titleBarOf("theme-switcher").should(($bar) => {
        const bar = rectOf($bar);
        const close = rectOf($bar.find('[data-cy="window-close"]'));
        const minimize = rectOf($bar.find('[data-cy="window-minimize"]'));
        const title = rectOf($bar.find("span").first());
        const sideOf = (rect: DOMRect) => (middleOf(rect) < middleOf(bar) ? "left" : "right");

        expect(sideOf(close), `${theme} close button`).to.eq(original.closeButton);
        expect(sideOf(minimize), `${theme} minimize button`).to.eq(original.minimizeButton);
        if (original.title === "middle") {
          expect(middleOf(title), `${theme} title`).to.be.closeTo(middleOf(bar), 4);
        } else {
          expect(title.left - bar.left, `${theme} title`).to.be.lessThan(40);
        }
      });
    });
    logFlowMetric("Styles: arrangement", start);
  });

  it("has a bar that is large enough to use in every style", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      cy.get('[data-cy="taskbar"]').should(($bar) =>
        expect(rectOf($bar).height, `${theme} bar`).to.be.at.least(36),
      );
      cy.get('[data-cy="start-button"], [data-cy="taskbar-entry"]').should(($parts) => {
        expect($parts.length, "parts").to.eq(3);
        for (const part of $parts) {
          const { height } = part.getBoundingClientRect();
          expect(height, `${theme} ${part.dataset.cy}`).to.be.at.least(32);
        }
      });
    });
    logFlowMetric("Styles: size of the bar", start);
  });

  it("draws every symbol inside its button and offers no maximize button", () => {
    const start = performance.now();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      cy.get('[data-cy="window"] svg, [data-cy="taskbar"] svg')
        .should("have.length.at.least", 8)
        .each(($glyph) => {
          const button = $glyph.parent();
          if (button.css("display") === "none") return;
          // The maximize button does nothing, so a style may draw it without its symbol.
          if ($glyph.attr("data-glyph") === "maximize" && $glyph.css("display") === "none") return;
          const glyph = rectOf($glyph as JQuery<HTMLElement>);
          const around = rectOf(button);
          const name = `${theme} ${$glyph.attr("data-glyph")}`;

          expect(glyph.width, `${name} width`).to.be.greaterThan(0);
          expect(glyph.left, `${name} left`).to.be.at.least(around.left);
          expect(glyph.right, `${name} right`).to.be.at.most(around.right);
          expect(glyph.top, `${name} top`).to.be.at.least(around.top);
          expect(glyph.bottom, `${name} bottom`).to.be.at.most(around.bottom);
        });

      cy.get('[data-cy="window-maximize"]').each(($maximize) => {
        expect($maximize.prop("tagName")).to.eq("SPAN");
        expect($maximize.attr("aria-hidden")).to.eq("true");
      });
    });
    logFlowMetric("Styles: symbols", start);
  });

  it("has readable texts in every style", () => {
    const start = performance.now();
    const texts = [
      ".window-title-bar span:first-of-type",
      '[data-cy="window-content"] p',
      '[data-cy="window-content"] label span',
      '[data-cy="window-content"] input',
      '[data-cy="window-content"] button',
      '[data-cy="start-button"] span',
      '[data-cy="start-menu-item"]',
      '[data-cy="taskbar-entry"] span',
      '[data-cy="taskbar"] > div:last-child > span',
    ];

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      startButton().click();
      texts.forEach((text) => {
        cy.get(text).should(($elements) => {
          expect($elements.length, text).to.be.greaterThan(0);
          for (const element of $elements) expectReadable(element, `${theme} ${text}`);
        });
      });
      startButton().click();
    });
    logFlowMetric("Styles: readable texts", start);
  });

  it("has readable names under the desktop icons, also for the chosen icon", () => {
    const start = performance.now();

    // The wallpaper of WinXP is a photo, so its colours cannot be read from the page.
    themeNames
      .filter((theme) => theme !== "WinXP")
      .forEach((theme) => {
        chooseTheme(theme);
        cy.get('[data-cy="desktop-icon"]').first().click();
        cy.get('[data-cy="desktop-icon"][aria-pressed="true"]').should("have.length", 1);
        cy.get('[data-cy="desktop-icon"] > span:last-child').should(($names) => {
          expect($names.length, "icon names").to.be.greaterThan(1);
          for (const name of $names) expectReadable(name, `${theme} icon name`);
        });
      });
    logFlowMetric("Styles: readable icon names", start);
  });
});
