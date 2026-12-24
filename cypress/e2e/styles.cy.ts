import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { differsWithoutColour, edgesOf, expectAllReadable, hiddenOn } from "../support/contrast";
import { hover, pressDown, releaseOver } from "../support/hover";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  barSpace,
  chooseTheme,
  kindButton,
  kindNames,
  kindOf,
  openKind,
  rectOf,
  startButton,
  themeMenu,
  windowOfType,
} from "../support/windows";

// What makes each style look like its original (docs/style-core.md). These tests never write data.

type Arrangement = {
  bar: "top" | "bottom";
  closeButton: "left" | "right";
  minimizeButton: "left" | "right";
  title: "left" | "middle";
};

/** From the reference sheets, not from the definitions. */
const originals: Record<ThemeName, Arrangement> = {
  Win1: { bar: "bottom", closeButton: "left", minimizeButton: "right", title: "middle" },
  Win31: { bar: "bottom", closeButton: "left", minimizeButton: "right", title: "middle" },
  Win95: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win98: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win2000: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  WinXP: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  WinVista: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win7: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win8: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "middle" },
  Win10: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  Win11: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
  macSystem1: { bar: "top", closeButton: "left", minimizeButton: "right", title: "middle" },
  classicMac: { bar: "top", closeButton: "left", minimizeButton: "right", title: "middle" },
  macOSX: { bar: "top", closeButton: "left", minimizeButton: "left", title: "middle" },
  macLeopard: { bar: "top", closeButton: "left", minimizeButton: "left", title: "middle" },
  macYosemite: { bar: "top", closeButton: "left", minimizeButton: "left", title: "middle" },
  macBigSur: { bar: "top", closeButton: "left", minimizeButton: "left", title: "middle" },
  ubuntu804: { bar: "top", closeButton: "right", minimizeButton: "right", title: "middle" },
  ubuntu2404: { bar: "top", closeButton: "right", minimizeButton: "right", title: "middle" },
  fedora: { bar: "top", closeButton: "right", minimizeButton: "right", title: "middle" },
  kubuntu: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "middle" },
  linuxMint: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "middle" },
  amiga: { bar: "top", closeButton: "left", minimizeButton: "right", title: "left" },
  atariTos: { bar: "top", closeButton: "left", minimizeButton: "right", title: "middle" },
  geos: { bar: "top", closeButton: "right", minimizeButton: "right", title: "middle" },
  riscOs: { bar: "bottom", closeButton: "left", minimizeButton: "left", title: "middle" },
  irix: { bar: "top", closeButton: "left", minimizeButton: "right", title: "left" },
  nextStep: { bar: "bottom", closeButton: "right", minimizeButton: "left", title: "middle" },
  os2Warp: { bar: "top", closeButton: "right", minimizeButton: "right", title: "left" },
  beOs: { bar: "top", closeButton: "left", minimizeButton: "right", title: "left" },
  solarisCde: { bar: "bottom", closeButton: "left", minimizeButton: "right", title: "middle" },
  chromeOs: { bar: "bottom", closeButton: "right", minimizeButton: "right", title: "left" },
};

const titleBarOf = (type: string) => windowOfType(type).find(".window-title-bar");
const middleOf = ({ left, right }: DOMRect) => (left + right) / 2;

/** Everything that is painted for a title bar and its text. */
function lookOf($bar: JQuery<HTMLElement>) {
  const bar = getComputedStyle($bar[0]);
  const title = getComputedStyle($bar.find("span")[0]);
  return [bar.backgroundImage, bar.backgroundColor, title.color, title.backgroundColor].join("|");
}

/** Everything that can show the state of a button: focus, pointed at, pressed or open. */
function stateLookOf(element: Element) {
  const look = getComputedStyle(element);
  const outline = look.outlineStyle === "none" || look.outlineWidth === "0px" ? "" : look.outline;
  const { boxShadow, backgroundColor, backgroundImage, borderColor, color } = look;
  return [outline, boxShadow, backgroundColor, backgroundImage, borderColor, color].join("|");
}

/** A look that changes slowly would still be the old one when it is read. */
const stopTransitions = () =>
  cy.document().then((page) => {
    const style = page.createElement("style");
    style.textContent = "* { transition: none !important; }";
    page.head.append(style);
  });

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

      // The space for both bars is always free, so nothing moves when the theme changes.
      cy.get('[data-cy="window-layer"]').should(($layer) => {
        const { top, bottom } = rectOf($layer);
        expect([top, bottom], `${theme} windows`).to.deep.eq([barSpace, 720 - barSpace]);
      });
      cy.get('[data-cy="taskbar"]').then(($bar) => {
        const bar = rectOf($bar);
        expect(bar.top, `${theme} bar`).to.eq(original.bar === "top" ? 0 : 720 - bar.height);

        startButton().click();
        // The menu touches the button, which lies a few pixels inside the bar.
        cy.get('[data-cy="start-menu"]').should(($menu) => {
          const menu = rectOf($menu);
          if (original.bar === "top") {
            expect(menu.top, `${theme} menu`).to.be.closeTo(bar.bottom, 5);
          } else {
            expect(menu.bottom, `${theme} menu`).to.be.closeTo(bar.top, 5);
          }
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
        expect(rectOf($bar).height, `${theme} bar`).to.be.within(36, barSpace),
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

  it("draws every symbol in the middle of its button and offers no maximize button", () => {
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

          // Half a pixel off is normal: an odd symbol in an even button, or an edge without a border.
          if (button.closest(".window-title-bar").length > 0) {
            const down = (glyph.top + glyph.bottom - around.top - around.bottom) / 2;
            expect(middleOf(glyph), `${name} across`).to.be.closeTo(middleOf(around), 1);
            expect(down, `${name} down`).to.be.closeTo(0, 1);

            // Pixel art looks crooked when it lies between the pixels of the screen.
            if ($glyph.attr("shape-rendering") === "crispEdges") {
              const away = [glyph.left - around.left, glyph.top - around.top];
              expect(away, `${name} on whole pixels`).to.deep.eq(away.map(Math.round));
            }
          }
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
        cy.get(text).should(($elements) => expectAllReadable($elements, `${theme} ${text}`));
      });
      startButton().click();
    });
    logFlowMetric("Styles: readable texts", start);
  });

  it("shows where the keyboard focus is in every style", () => {
    const start = performance.now();
    const parts = [
      '[data-cy="start-button"]',
      '[data-cy="start-menu-item"]',
      '[data-cy="taskbar-entry"] button',
      '[data-cy="window-close"]',
      '[data-cy="window-minimize"]',
      '[data-window-type="contact"] input',
      '[data-window-type="contact"] textarea',
      '[data-window-type="contact"] [data-cy="window-content"] button',
    ];
    const switcherParts = [
      '[data-cy="theme-kind"][aria-expanded="false"]',
      '[data-cy="theme-kind"][aria-expanded="true"]',
      '[data-cy="theme-option"][aria-pressed="false"]',
      '[data-cy="theme-option"][aria-pressed="true"]',
    ];
    const expectVisibleFocus = (theme: ThemeName, wanted: string[]) => {
      // After a key the browser shows the focus, also when a script moves it.
      cy.press(Cypress.Keyboard.Keys.TAB);

      cy.document().then((page) => {
        const invisible = wanted.filter((part) => {
          const element = page.querySelector<HTMLElement>(part)!;
          (page.activeElement as HTMLElement | null)?.blur();
          const without = stateLookOf(element);
          element.focus();
          expect(element.matches(":focus-visible"), `${theme} focus on ${part}`).to.eq(true);
          return stateLookOf(element) === without;
        });
        expect(invisible, `${theme}: no visible focus`).to.deep.eq([]);
      });
    };
    stopTransitions();

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      startButton().click();
      cy.get('[data-cy="start-menu"]').should("be.visible");
      expectVisibleFocus(theme, parts);

      // Opening this menu closes the other one.
      openKind(kindOf(theme));
      expectVisibleFocus(theme, switcherParts);
      kindButton(kindOf(theme)).click();
    });
    logFlowMetric("Styles: keyboard focus", start);
  });

  it("shows the names in the theme switcher on one line and completely in every style", () => {
    const start = performance.now();

    /** The parts whose text is cut off, takes two lines or sticks out of its button. */
    const faultsOf = (texts: HTMLElement[]) =>
      texts
        .filter((text) => {
          const button = text.closest("button")!.getBoundingClientRect();
          const { left, right, height } = text.getBoundingClientRect();
          const oneLine = parseFloat(getComputedStyle(text).fontSize) * 1.6;
          return left < button.left || right > button.right || height > oneLine;
        })
        .map((text) => text.textContent);

    themeNames.forEach((theme) => {
      chooseTheme(theme);
      cy.get('[data-cy="kind-name"]').should(($names) => {
        expect($names).to.have.length(kindNames.length);
        expect(faultsOf([...$names]), `${theme} buttons`).to.deep.eq([]);
      });
      kindNames.forEach((kind) => {
        openKind(kind);
        cy.get('[data-cy="theme-option"] > span').should(($texts) => {
          const texts = [...$texts].filter((text) => text.textContent !== "");
          expect(faultsOf(texts), `${theme} menu of ${kind}`).to.deep.eq([]);
          const list = $texts[0].closest("button")!.parentElement!;
          expect(list.scrollWidth, `${theme} width of ${kind}`).to.be.at.most(list.clientWidth);
        });
      });
      kindButton("other").click();
    });
    logFlowMetric("Styles: names in the theme switcher", start);
  });

  it("shows the state of every part of the theme switcher in every style", () => {
    const start = performance.now();
    let edges: ReturnType<typeof edgesOf>[] = [];
    cy.get<HTMLImageElement>('[data-cy="kind-logo"]').should(($logos) => {
      expect($logos).to.have.length(kindNames.length);
      for (const logo of $logos) expect(logo.naturalWidth, logo.src).to.eq(96);
      edges = [...$logos].map(edgesOf);
    });
    stopTransitions();

    themeNames.forEach((theme) => {
      const looks: Record<string, string> = {};
      /** Checks a state of the button of Mac, and that it looks different from the normal one. */
      const checkMac = (state: string) =>
        kindButton("macintosh").then(($mac) => {
          looks[state] = stateLookOf($mac[0]);
          expectAllReadable($mac.find('[data-cy="kind-name"]'), `${theme} ${state} button`);
          expect(hiddenOn(edges[1], $mac.find("img")[0]), `${theme} ${state} logo`).to.deep.eq([]);
          if (state !== "normal") {
            expect(looks[state], `${theme} ${state} button`).not.to.eq(looks.normal);
          }
        });

      chooseTheme(theme);
      windowOfType("theme-switcher").find("p").then(hover);
      checkMac("normal");
      kindButton("macintosh").then(hover);
      checkMac("pointed at");
      kindButton("macintosh").then(pressDown);
      checkMac("pressed");
      windowOfType("theme-switcher").find("p").then(releaseOver);

      // The other three logos on the colours that a button can have.
      cy.get('[data-cy="kind-logo"]').should(($logos) => {
        const hidden = [...$logos].flatMap((logo, index) => hiddenOn(edges[index], logo));
        expect(hidden, `${theme} logos`).to.deep.eq([]);
      });

      openKind("macintosh");
      windowOfType("theme-switcher").find("p").then(hover);
      checkMac("open");
      cy.get('[data-cy="theme-kind"]').should(($kinds) => {
        const [windows, mac] = $kinds;
        expect(differsWithoutColour(mac, windows), `${theme} open without colour`).to.eq(true);
        const hidden = edges.flatMap((edge) => hiddenOn(edge, mac.querySelector("img")!));
        expect(hidden, `${theme} logos on an open button`).to.deep.eq([]);
      });

      const line = () => themeMenu().find('[data-cy="theme-option"]').eq(1);
      cy.get('[data-cy="theme-option"] > span').should(($texts) => {
        const texts = [...$texts].filter((text) => text.textContent !== "");
        expectAllReadable(texts, `${theme} menu`);
      });
      line().then(($line) => {
        const normal = stateLookOf($line[0]);
        hover($line);
        line().should(($pointedAt) => {
          expect(stateLookOf($pointedAt[0]), `${theme} line`).not.to.eq(normal);
          expectAllReadable($pointedAt.children("[data-cy='theme-name']"), `${theme} line`);
        });
      });
      kindButton("macintosh").click();
    });
    logFlowMetric("Styles: states of the theme switcher", start);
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
          expectAllReadable($names, `${theme} icon names`);
        });
      });
    logFlowMetric("Styles: readable icon names", start);
  });
});
