import { logIn } from "../support/admin";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  openProject,
  pictureArea,
  projectContent,
  servePictureFixtures,
} from "../support/pictures";
import { seedProjects } from "../support/testData";
import { rectOf, windowOfType } from "../support/windows";

// Project windows on the desktop: their layout and their pictures.

describe("Project layouts", () => {
  beforeEach(() => {
    cy.viewport(1280, 720); // a project window fits completely
    servePictureFixtures();
  });

  it("opens each project in its own layout", () => {
    const start = performance.now();
    const shapes = { landscape: 16 / 9, block: 1, mobile: 9 / 16 };

    cy.visit("/");
    [seedProjects.visibleA, seedProjects.visibleB, seedProjects.visibleC].forEach((project) => {
      openProject(project.title);
      projectContent(project.title)
        .should("be.visible")
        .and("have.attr", "data-layout", project.layout)
        .and("contain.text", project.description);

      projectContent(project.title)
        .find(pictureArea)
        .should(($area) => {
          const { width, height } = rectOf($area);
          expect(width / height, project.layout).to.be.closeTo(shapes[project.layout], 0.02);
        });

      // Visitors no longer choose the layout.
      projectContent(project.title)
        .contains("button", /landscape|block|mobile/i)
        .should("not.exist");

      windowOfType("projects").find('[data-cy="window-close"]').click();
      windowOfType("projects").should("not.exist");
    });
    logFlowMetric("Project: open each layout", start);
  });

  it("does not send the pictures of hidden projects with the desktop", () => {
    const start = performance.now();
    const { visibleB, hidden } = seedProjects;

    const checkDesktop = () =>
      cy
        .request("/")
        .its("body")
        .then((page: string) => {
          const sent = (text: string) => page.includes(text);

          expect(sent(visibleB.pictures[0].description), "description of project B").to.eq(true);
          expect(sent(visibleB.pictures[1].url), "second picture of project B").to.eq(true);
          expect(sent(hidden.pictures[0].description), "hidden description").to.eq(false);
          expect(sent(hidden.title), "hidden project").to.eq(false);
        });

    // The database refuses visitors; for a signed-in user only the app leaves hidden projects out.
    checkDesktop();
    logIn();
    checkDesktop();
    logFlowMetric("Project: keep hidden pictures private", start);
  });
});
