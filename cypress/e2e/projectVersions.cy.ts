import type { ProjectVersion } from "../../features/projects/types";
import { themeNames, type ThemeName } from "../../features/theme/themeNames";
import { expectReadable } from "../support/contrast";
import { hover } from "../support/hover";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  currentPicture,
  expectPictureRequests,
  nextButton,
  openProject,
  pictureArea,
  picturePosition,
  projectContent,
  servePictureFixtures,
  slowDown,
} from "../support/pictures";
import type { SeedProjectRow } from "../../supabase/seed/projects";
import { seedProjects } from "../support/testData";
import {
  chosenTab,
  description,
  expectTabInView,
  expectVersion,
  rowBack,
  rowForward,
  versionRow,
  versionTab,
  versionTabs,
} from "../support/versions";
import {
  barSpace,
  chooseTheme,
  containerOf,
  dragWindow,
  endDrag,
  moveDrag,
  openApp,
  rectOf,
  startDrag,
  taskbarEntryFor,
  windowOfType,
} from "../support/windows";

// Choosing a version inside a project window. These tests never write data.

const { SPACE, TAB, LEFT, RIGHT } = Cypress.Keyboard.Keys;

const { visibleA, visibleB, visibleC, withoutPictures, versions, manyVersions } = seedProjects;
const { title } = versions;

/** All versions of a project of the seed, newest first. */
const versionsOf = (project: SeedProjectRow): ProjectVersion[] => [
  {
    name: project.version_name,
    description: project.description,
    tags: project.tags,
    duration: project.duration,
    layout: project.layout,
    pictures: project.pictures,
    githubLink: project.Github_Link,
  },
  ...project.older_versions,
];

const [v3, v2, v1] = versionsOf(versions);
const manyNames = versionsOf(manyVersions).map(({ name }) => name);

const inProject = (selector: string) => projectContent(title).find(selector);
const inMany = (selector: string) => projectContent(manyVersions.title).find(selector);

/** Opens the desktop in a style that was chosen before. */
function visitIn(theme: ThemeName) {
  cy.setCookie("theme", theme);
  cy.visit("/");
  cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", theme);
}

/** Puts the focus on the row with only the keyboard. */
function tabToRow() {
  windowOfType("projects").find('[data-cy="window-close"]').focus();
  cy.press(TAB);
}

const closeProject = () => {
  windowOfType("projects").find('[data-cy="window-close"]').click();
  windowOfType("projects").should("not.exist");
};

beforeEach(() => {
  cy.viewport(1280, 720); // a project window fits completely
  servePictureFixtures();
});

// Also after a test that failed while the browser was slow.
afterEach(() => slowDown(1));

describe("Project versions", () => {
  it("shows the content of each version, chosen with the mouse", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(title);
    inProject(versionTabs).should(($tabs) => {
      const names = $tabs.toArray().map(({ textContent }) => textContent);
      expect(names, "from new to old").to.deep.eq([v3.name, v2.name, v1.name]);
    });

    // Opens with the newest, so that one is only chosen after another one.
    expectVersion(title, v3);
    for (const version of [v2, v1, v3]) {
      versionTab(title, version.name).click();
      expectVersion(title, version);
      projectContent(title)
        .should("have.attr", "data-layout", version.layout)
        .and("contain.text", version.tags[0])
        .and("contain.text", version.duration);
      inProject("a").should("have.attr", "href", version.githubLink);
      inProject(pictureArea).should(version.pictures.length > 0 ? "be.visible" : "not.exist");
    }
    windowOfType("projects").should("have.length", 1);
    windowOfType("projects").find(".window-title-bar").should("contain.text", title);
    logFlowMetric("Versions: choose with the mouse", start);
  });

  // Enter does the same, but the Enter of Cypress presses no buttons; VersionTabs.test.tsx covers it.
  it("chooses versions with only the keyboard", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(title);
    tabToRow();
    versionTab(title, v3.name).should("have.focus");

    // The arrow keys only move, and stop at the ends.
    cy.press(LEFT);
    versionTab(title, v3.name).should("have.focus");
    cy.press(RIGHT);
    versionTab(title, v2.name).should("have.focus");
    expectVersion(title, v3);
    cy.press(SPACE);
    expectVersion(title, v2);
    versionTab(title, v2.name).should("have.focus");

    cy.press(RIGHT);
    cy.press(RIGHT);
    versionTab(title, v1.name).should("have.focus");
    cy.press(SPACE);
    expectVersion(title, v1);

    // The row is one stop: the next one is in the content.
    cy.press(TAB);
    inProject("a").should("have.focus");
    logFlowMetric("Versions: choose with the keyboard", start);
  });

  it("keeps the window and the tabs in place in every layout", () => {
    const start = performance.now();
    const places = () =>
      windowOfType("projects").then(($window) =>
        JSON.stringify([
          rectOf($window),
          rectOf($window.find(versionRow)),
          ...$window
            .find(versionTabs)
            .toArray()
            .map((tab) => [tab.getBoundingClientRect().left, tab.getBoundingClientRect().width]),
        ]),
      );

    cy.visit("/");
    openProject(title);
    expectVersion(title, v3);
    places().then((before) => {
      for (const version of [v2, v1, v3]) {
        versionTab(title, version.name).click({ scrollBehavior: false });
        expectVersion(title, version);
        places().should("eq", before);
      }
    });
    logFlowMetric("Versions: nothing moves", start);
  });

  it("starts a version at its first picture and at the top of its text", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(title);
    inProject(picturePosition).should("have.text", "1 / 2");
    inProject(nextButton).click();
    inProject(picturePosition).should("have.text", "2 / 2");
    inProject(description).scrollTo("bottom");
    inProject(description).should(($box) => expect($box[0].scrollTop).to.be.greaterThan(0));

    versionTab(title, v1.name).click();
    expectVersion(title, v1);
    inProject(currentPicture).find("img").should("have.attr", "alt", v1.pictures[0].description);

    versionTab(title, v3.name).click();
    expectVersion(title, v3);
    inProject(picturePosition).should("have.text", "1 / 2");
    inProject(description).should(($box) => expect($box[0].scrollTop).to.eq(0));
    closeProject();

    // From one long text to another: a short one would go to the top without any help.
    openProject(manyVersions.title);
    inMany(description).scrollTo("bottom");
    inMany(description).should(($box) => expect($box[0].scrollTop).to.be.greaterThan(0));
    versionTab(manyVersions.title, manyNames[1]).click();
    inMany(chosenTab).should("have.text", manyNames[1]);
    inMany(description).should(($box) => {
      expect($box[0].scrollHeight, "long text").to.be.greaterThan($box[0].clientHeight);
      expect($box[0].scrollTop, "top of the text").to.eq(0);
    });
    logFlowMetric("Versions: start at the beginning", start);
  });

  it("keeps the version of each window until it is closed", () => {
    const start = performance.now();
    const ids: string[] = [];
    const open = (index: number) => {
      openProject(title);
      windowOfType("projects")
        .should("have.length", 1)
        .invoke("attr", "data-window-id")
        .then((id) => (ids[index] = id!));
      expectVersion(title, v3);
    };
    const minimize = () => {
      windowOfType("projects").find('[data-cy="window-minimize"]').click();
      windowOfType("projects").should("not.exist");
    };
    const restore = (index: number) =>
      cy.then(() => taskbarEntryFor(ids[index]).find("button").first().click());
    const expectIn = (index: number, name: string) =>
      cy.then(() =>
        cy.get(`[data-window-id="${ids[index]}"] ${chosenTab}`).should("have.text", name),
      );

    cy.visit("/");
    open(0);
    versionTab(title, v2.name).click();
    dragWindow("projects", 40, 10);
    expectVersion(title, v2);
    minimize();

    open(1);
    versionTab(title, v1.name).click();
    minimize();

    restore(0);
    expectIn(0, v2.name);
    restore(1);
    expectIn(1, v1.name);
    expectIn(0, v2.name);

    openApp("theme-switcher");
    chooseTheme("Win98");
    expectIn(0, v2.name);
    expectIn(1, v1.name);

    // A closed window forgets its version.
    cy.then(() => taskbarEntryFor(ids[0]).find('[data-cy="taskbar-entry-close"]').click());
    cy.then(() => taskbarEntryFor(ids[1]).find('[data-cy="taskbar-entry-close"]').click());
    windowOfType("projects").should("not.exist");
    open(0);
    logFlowMetric("Versions: two windows", start);
  });

  it("loads no pictures of a version before it is chosen", () => {
    const start = performance.now();

    // On a slow computer a picture was once counted twice.
    slowDown(5);
    cy.visit("/");
    openProject(title);
    inProject('[data-cy="picture"][data-status="ready"]').should("have.length", 2);
    slowDown(1);
    expectPictureRequests(2);

    tabToRow();
    cy.press(RIGHT);
    cy.press(RIGHT);
    versionTab(title, v1.name).should("have.focus");
    // Long enough for a request that should not be there.
    cy.wait(300);
    expectPictureRequests(2);

    cy.press(SPACE);
    inProject(currentPicture).should("have.attr", "data-status", "ready");
    expectPictureRequests(3);
    logFlowMetric("Versions: load pictures when chosen", start);
  });

  it("shows no tabs for one version", () => {
    const start = performance.now();

    cy.visit("/");
    openProject(visibleA.title);
    projectContent(visibleA.title).should("contain.text", visibleA.description);
    projectContent(visibleA.title).find(`${versionRow}, [role="tab"]`).should("not.exist");
    logFlowMetric("Versions: only one", start);
  });

  it("drags the window by its title bar, not by the tabs", () => {
    const start = performance.now();
    const expectAt = (left: number, top: number) =>
      containerOf("projects").should(($container) => {
        expect(rectOf($container).left, "left").to.be.closeTo(left, 1);
        expect(rectOf($container).top, "top").to.be.closeTo(top, 1);
      });

    cy.visit("/");
    openProject(title);
    containerOf("projects").then(($container) => {
      const { left, top } = rectOf($container);

      versionTab(title, v2.name).then(($tab) => {
        const tab = rectOf($tab);
        const from = { x: tab.left + tab.width / 2, y: tab.top + tab.height / 2 };
        startDrag(from);
        moveDrag({ x: from.x - 80, y: from.y + 20 });
        endDrag({ x: from.x - 80, y: from.y + 20 });
      });
      expectAt(left, top);

      dragWindow("projects", 60, 20);
      expectAt(left + 60, top + 20);
    });
    logFlowMetric("Versions: drag the window", start);
  });
});

describe("Project versions in every style", () => {
  /** The window is on the screen, and only the description can scroll. */
  function expectNoScrolling(name: string) {
    windowOfType("projects").should(($window) => {
      const { top, bottom } = rectOf($window);
      expect(top, `${name}: top`).to.be.at.least(barSpace);
      expect(bottom, `${name}: bottom`).to.be.at.most(720 - barSpace);

      const content = $window.find('[data-cy="window-content"]')[0];
      expect(content.scrollHeight, `${name}: height`).to.be.at.most(content.clientHeight);
      expect(content.scrollWidth, `${name}: width`).to.be.at.most(content.clientWidth);

      // Nothing is cut off either.
      const edge = content.getBoundingClientRect();
      for (const part of $window.find(`h2, a, ${description}, [data-cy="picture-bar"]`)) {
        expect(part.getBoundingClientRect().bottom, `${name}: ${part.tagName}`).to.be.at.most(
          edge.bottom,
        );
      }
    });
  }

  it("never scrolls as a whole, in every layout and style", () => {
    const start = performance.now();

    for (const theme of themeNames) {
      visitIn(theme);
      openProject(manyVersions.title);
      for (const version of versionsOf(manyVersions).slice(0, 4)) {
        versionTab(manyVersions.title, version.name).click();
        expectVersion(manyVersions.title, version);
        inMany(description).should(($box) => {
          const box = $box[0];
          expect(box.scrollHeight, `${theme}: long text`).to.be.greaterThan(box.clientHeight);
          expect(box.clientHeight, `${theme}: room to read`).to.be.greaterThan(80);
        });
        expectNoScrolling(`${theme}, ${version.name}`);
      }
      closeProject();

      for (const project of [visibleA, visibleB, visibleC, withoutPictures]) {
        openProject(project.title);
        projectContent(project.title).should("contain.text", project.description);
        expectNoScrolling(`${theme}, ${project.title}`);
        closeProject();
      }
    }
    logFlowMetric("Versions: no scrolling", start);
  });

  /** What is drawn for a tab, with and without its colours. */
  function lookOf(tab: HTMLElement) {
    const style = getComputedStyle(tab);
    const look = [
      style.backgroundImage,
      style.backgroundColor,
      style.boxShadow,
      style.borderTopWidth,
      style.borderBottomWidth,
      style.color,
      style.filter,
      style.outlineStyle,
    ].join("|");
    return { look, shape: look.replace(/rgba?\([^)]*\)/g, "colour") };
  }

  it("looks chosen, pointed at and focused in every style, and stays readable", () => {
    const start = performance.now();

    for (const theme of themeNames) {
      visitIn(theme);
      openProject(title);
      windowOfType("projects").find(".window-title-bar").then(hover); // away from the tabs
      const tab = () => versionTab(title, v2.name);

      tab().then(($normal) => {
        const normal = lookOf($normal[0]);
        expectReadable($normal[0], `${theme} tab`);

        inProject(chosenTab).then(($chosen) => {
          const chosen = lookOf($chosen[0]);
          expect(chosen.shape, `${theme}: chosen by more than colour`).not.to.eq(normal.shape);
          expectReadable($chosen[0], `${theme} chosen tab`);

          hover($normal);
          tab().should(($tab) => {
            expect($tab[0].matches(":hover"), `${theme}: under the mouse`).to.eq(true);
            const { look } = lookOf($tab[0]);
            expect(look, `${theme}: pointed at`).not.to.eq(normal.look);
            expect(look, `${theme}: pointed at is not chosen`).not.to.eq(chosen.look);
            expectReadable($tab[0], `${theme} tab under the mouse`);
          });
        });

        tabToRow();
        cy.press(RIGHT);
        tab()
          .should("have.focus")
          .and(($tab) => {
            const { outlineStyle, outlineWidth } = getComputedStyle($tab[0]);
            expect(outlineStyle, `${theme}: line around the focus`).not.to.eq("none");
            expect(parseFloat(outlineWidth), `${theme}: line`).to.be.at.least(1);
          });
      });
    }
    logFlowMetric("Versions: states of the tabs", start);
  });
});

describe("Projects with many versions", () => {
  const [first, last] = [manyNames[0], manyNames[9]];
  const many = manyVersions.title;
  const tab = (name: string) => versionTab(many, name);

  /** Clicks a row arrow until it is no longer needed. */
  function clickArrowToTheEnd(arrow: string, clicks = 0) {
    expect(clicks, "clicks to the end").to.be.at.most(10);
    inMany(arrow).then(($arrow) => {
      if ($arrow.is(":disabled")) return;
      cy.wrap($arrow).click();
      clickArrowToTheEnd(arrow, clicks + 1);
    });
  }

  it("reaches every one of ten long names in every style", () => {
    const start = performance.now();

    for (const theme of themeNames) {
      visitIn(theme);
      openProject(many);

      inMany(versionTabs).should(($tabs) => {
        expect($tabs.length).to.eq(10);
        const boxes = $tabs.toArray().map((element) => {
          const letters = document.createRange();
          letters.selectNodeContents(element);
          const name = letters.getBoundingClientRect();
          const box = element.getBoundingClientRect();
          expect(name.width, "complete name").to.be.at.most(box.width);
          expect(getComputedStyle(element).textOverflow, "complete name").to.eq("clip");
          return box;
        });
        expect(new Set(boxes.map(({ top }) => top)).size, "one line").to.eq(1);
        for (const { height } of boxes) expect(height, "height of a tab").to.be.at.most(27);
      });
      windowOfType("projects").should(($window) => {
        const inside = rectOf($window.find('[data-cy="window-content"]'));
        const row = rectOf($window.find(versionRow));
        expect(row.left, "row").to.be.at.least(inside.left);
        expect(row.right, "row").to.be.at.most(inside.right);
      });

      // With the mouse. The arrows only move the row.
      inMany(rowBack).should("be.disabled");
      inMany(rowForward).should(($arrow) => expectReadable($arrow[0], `${theme} row arrow`));
      clickArrowToTheEnd(rowForward);
      inMany(chosenTab).should("have.text", first);
      expectTabInView(many, last);
      tab(last).click({ scrollBehavior: false });
      inMany(chosenTab).should("have.text", last);
      clickArrowToTheEnd(rowBack);
      expectTabInView(many, first);
      tab(first).click({ scrollBehavior: false });
      inMany(chosenTab).should("have.text", first);

      // With only the keyboard.
      tabToRow();
      for (let step = 1; step <= 9; step++) cy.press(RIGHT);
      tab(last).should("have.focus");
      expectTabInView(many, last);
      cy.press(SPACE);
      inMany(chosenTab).should("have.text", last);
      closeProject();

      openProject(title);
      inProject(versionTabs).should("have.length", 3);
      inProject(`${rowBack}, ${rowForward}`).should("not.exist");
    }
    logFlowMetric("Versions: ten long names", start);
  });

  it("brings the chosen version into view after another style", () => {
    const start = performance.now();

    visitIn("Win98");
    openProject(many);
    clickArrowToTheEnd(rowForward);
    tab(last).click({ scrollBehavior: false });
    openApp("theme-switcher");
    for (const theme of ["classicMac", "macOSX", "Win7", "WinXP"] as const) {
      chooseTheme(theme);
      inMany(chosenTab).should("have.text", last);
      expectTabInView(many, last);
    }
    logFlowMetric("Versions: in view after another style", start);
  });
});
