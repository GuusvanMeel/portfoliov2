import { editProject, logIn, projectForm, saveProject } from "../support/admin";
import { logFlowMetric } from "../support/logFlowMetric";
import { openProject, projectContent, servePictureFixtures } from "../support/pictures";
import { seedProjects } from "../support/testData";

// The layout and the pictures of a project in the admin panel, and the result on the desktop.

describe("Admin project layout and pictures", () => {
  beforeEach(() => {
    cy.task("resetTestDatabase");
    servePictureFixtures();
    logIn();
  });

  it("keeps a chosen layout after a reload and uses it on the desktop", () => {
    const start = performance.now();
    const { title } = seedProjects.visibleA;

    editProject(title);
    projectForm().find('[name="layout"]').should("have.value", "landscape").select("mobile");
    saveProject();

    cy.reload();
    editProject(title);
    projectForm().find('[name="layout"]').should("have.value", "mobile");

    cy.visit("/");
    openProject(title);
    projectContent(title).should("be.visible").and("have.attr", "data-layout", "mobile");
    logFlowMetric("Admin: choose a layout", start);
  });
});
