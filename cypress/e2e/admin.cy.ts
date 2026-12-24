import { addPicture, adminProject, logIn, typeInPicture } from "../support/admin";
import { expectReadableProject, lastChange } from "../support/answers";
import { logFlowMetric } from "../support/logFlowMetric";
import { editedProject, seedProjects, testProject } from "../support/testData";

// Admin flows against the TEST database, reset to the seed before every test.

/** Makes the next server action on /admin fail, as if the database refused it. */
const failNextServerAction = () => {
  cy.intercept(
    { method: "POST", pathname: "/admin", headers: { "next-action": /.+/ }, times: 1 },
    { statusCode: 500, body: "forced failure" },
  ).as("failedAction");
};

const desktopIcon = (title: string) =>
  cy.contains('[data-cy="desktop-icon"][data-icon-id^="project-"]', title);

const readableText = ({ description, tags }: { description: string; tags: string[] }) => ({
  description,
  tags,
});

describe("Admin project management", () => {
  beforeEach(() => {
    // Every admin test starts from the seed, so a failing test never affects the next one.
    cy.task("resetTestDatabase");
    logIn();
  });

  it("creates a project that is listed, kept after reload and shown on the desktop", () => {
    const start = performance.now();
    cy.get('[data-cy="create-project"]').click();

    cy.get('[data-cy="edit-project-form"]').within(() => {
      cy.get('[name="title"]').type(testProject.title);
      cy.get("#project-description").type(testProject.description);
      cy.get('[name="tags"]').type(testProject.tags);
      cy.get('[name="duration"]').type(testProject.duration);
      cy.get('[name="git"]').type(testProject.githubUrl);
    });
    addPicture();
    typeInPicture(1, "url", testProject.imageUrl);

    cy.get('[data-cy="edit-project-form"]').within(() => {
      // New projects are visible by default.
      cy.get('[data-cy="form-visibility-checkbox"]').should("be.checked");
      cy.get('[data-cy="save-project"]').click();
    });

    cy.get('[data-cy="edit-project-form"]').should("not.exist");
    adminProject(testProject.title).within(() => {
      cy.contains(testProject.description).should("be.visible");
      cy.contains("tag 3").should("be.visible");
      cy.get('[data-cy="visibility-pill"]').should("contain.text", "Visible");
    });

    cy.reload();
    adminProject(testProject.title).should("be.visible");

    cy.visit("/");
    // Without a picture of its own it gets the program icon of the theme.
    desktopIcon(testProject.title)
      .should("be.visible")
      .find<HTMLImageElement>('[data-icon="project"]')
      .should(($icon) => expect($icon[0].naturalWidth, "program icon").to.be.greaterThan(0));
    expectReadableProject(testProject.title, {
      description: testProject.description,
      tags: ["tag1", "tag2", "tag 3"],
    });
    logFlowMetric("Admin: create project", start);
  });

  it("edits a project and keeps the changes after reload", () => {
    const start = performance.now();
    expectReadableProject(seedProjects.visibleB.title, readableText(seedProjects.visibleB));
    adminProject(seedProjects.visibleB.title).find('[data-cy="edit-project"]').click();

    cy.get('[data-cy="edit-project-form"]').within(() => {
      cy.get('[name="title"]').clear().type(editedProject.title);
      cy.get("#project-description").clear().type(editedProject.description);
      cy.get('[name="tags"]').clear().type(editedProject.tags);
      cy.get('[name="duration"]').clear().type(editedProject.duration);
      cy.get('[data-cy="save-project"]').click();
    });

    cy.get('[data-cy="edit-project-form"]').should("not.exist");
    adminProject(editedProject.title).within(() => {
      cy.contains(editedProject.description).should("be.visible");
      cy.contains("edited-tag").should("be.visible");
    });

    cy.reload();
    adminProject(editedProject.title).should("be.visible");
    cy.contains('[data-cy="admin-project"]', seedProjects.visibleB.title).should("not.exist");
    expectReadableProject(seedProjects.visibleB.title, null);
    expectReadableProject(editedProject.title, {
      description: editedProject.description,
      tags: ["edited-tag", "tag2", "tag 3"],
    });
    logFlowMetric("Admin: edit project", start);
  });

  it("hides a project from the desktop and shows it again", () => {
    const start = performance.now();
    const title = seedProjects.visibleA.title;

    expectReadableProject(title, readableText(seedProjects.visibleA));
    adminProject(title).find('[data-cy="visibility-toggle"]').click();
    adminProject(title).find('[data-cy="visibility-pill"]').should("contain.text", "Hidden");
    cy.visit("/");
    cy.get('[data-cy="desktop"]').should("be.visible");
    desktopIcon(title).should("not.exist");
    expectReadableProject(title, null);

    cy.visit("/admin");
    adminProject(title).find('[data-cy="visibility-toggle"]').click();
    adminProject(title).find('[data-cy="visibility-pill"]').should("contain.text", "Visible");
    cy.visit("/");
    desktopIcon(title).should("be.visible");
    expectReadableProject(title, readableText(seedProjects.visibleA));
    logFlowMetric("Admin: toggle visibility", start);
  });

  it("gives search engines a later date after showing a project, and not that of a hidden one", () => {
    const toggleHidden = (pill: string) => {
      adminProject(seedProjects.hidden.title).find('[data-cy="visibility-toggle"]').click();
      adminProject(seedProjects.hidden.title)
        .find('[data-cy="visibility-pill"]')
        .should("contain.text", pill);
    };

    lastChange().then((seedDate) => {
      toggleHidden("Visible");
      lastChange().should("be.greaterThan", seedDate);
      // Hidden again, it no longer counts itself.
      toggleHidden("Hidden");
      lastChange().should("eq", seedDate);
    });
  });

  it("deletes a project after confirmation", () => {
    const start = performance.now();
    const title = seedProjects.visibleC.title;

    expectReadableProject(title, readableText(seedProjects.visibleC));
    cy.on("window:confirm", () => true);
    adminProject(title).find('[data-cy="delete-project"]').click();
    adminProject(title).should("not.exist");

    cy.reload();
    cy.get('[data-cy="create-project"]').should("be.visible");
    cy.contains('[data-cy="admin-project"]', title).should("not.exist");
    expectReadableProject(title, null);
    logFlowMetric("Admin: delete project", start);
  });

  it("remembers the grid view after a reload, from the first server render", () => {
    cy.get('[data-cy="view-option"][data-view-option="grid"]').click();
    cy.get('[data-cy="admin-projects"]').should("have.attr", "data-view", "grid");
    cy.getCookie("admin-view").its("value").should("eq", "grid");

    cy.request("/admin").its("body").should("contain", 'data-view="grid"');

    cy.reload();
    cy.get('[data-cy="view-option"][data-view-option="grid"]').should(
      "have.attr",
      "aria-pressed",
      "true",
    );
  });

  it("falls back to the list view for an invalid view cookie", () => {
    cy.setCookie("admin-view", "bogus");
    cy.request("/admin").its("body").should("contain", 'data-view="list"');
    cy.reload();
    cy.get('[data-cy="admin-projects"]').should("have.attr", "data-view", "list");
  });

  describe("when the server refuses a change", () => {
    const title = seedProjects.visibleA.title;

    it("shows an error when saving fails and keeps the project unchanged", () => {
      adminProject(title).find('[data-cy="edit-project"]').click();
      cy.get('[data-cy="edit-project-form"]').within(() => {
        cy.get('[name="title"]').clear().type("Title that must not be saved");
        failNextServerAction();
        cy.get('[data-cy="save-project"]').click();
      });

      cy.wait("@failedAction");
      cy.get('[data-cy="save-error"]').should("contain.text", "Could not save the project");
      // The form is longer than the screen, so look at the button that was used.
      cy.get('[data-cy="edit-project-form"] [data-cy="save-project"]').should("be.visible");
      cy.get('[name="title"]').should("have.value", "Title that must not be saved");

      cy.reload();
      adminProject(title).should("be.visible");
      cy.contains('[data-cy="admin-project"]', "Title that must not be saved").should("not.exist");
    });

    it("shows an error when deleting fails and keeps the project", () => {
      const alert = cy.stub().as("alert");
      cy.on("window:alert", alert);
      cy.on("window:confirm", () => true);

      failNextServerAction();
      adminProject(title).find('[data-cy="delete-project"]').click();

      cy.wait("@failedAction");
      cy.get("@alert").should(
        "have.been.calledWith",
        "Could not delete project. Please try again.",
      );
      adminProject(title).should("be.visible");
      cy.reload();
      adminProject(title).should("be.visible");
    });

    it("shows an error when changing visibility fails and keeps the old state", () => {
      const alert = cy.stub().as("alert");
      cy.on("window:alert", alert);

      failNextServerAction();
      adminProject(title).find('[data-cy="visibility-toggle"]').click();

      cy.wait("@failedAction");
      cy.get("@alert").should("have.been.calledWith", "Could not update project visibility.");
      adminProject(title).find('[data-cy="visibility-pill"]').should("contain.text", "Visible");
      cy.reload();
      adminProject(title).find('[data-cy="visibility-pill"]').should("contain.text", "Visible");
    });
  });
});
