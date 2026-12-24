import {
  addPicture,
  adminProject,
  editProject,
  expectPictureUrls,
  logIn,
  pictureField,
  projectForm,
  saveProject,
  typeInPicture,
} from "../support/admin";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  currentPicture,
  failPictures,
  gifToggle,
  nextButton,
  openProject,
  pictureArea,
  picturePosition,
  projectContent,
  servePictureFixtures,
} from "../support/pictures";
import { seedProjects } from "../support/testData";

// The layout and the pictures of a project in the admin panel, and the result on the desktop.

describe("Admin project layout and pictures", () => {
  const { visibleA, visibleB, withoutPictures } = seedProjects;
  const [wide, gif, tall, small] = visibleB.pictures.map(({ url }) => url);
  const { SPACE, TAB } = Cypress.Keyboard.Keys;

  /** The last part of an address is enough to recognise a picture in a changed address. */
  const nameOf = (url: string) => url.split("/upload/")[1];

  beforeEach(() => {
    cy.viewport(1280, 720);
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

  it("adds, reorders and removes pictures and shows the result on the desktop", () => {
    const start = performance.now();
    const { title } = withoutPictures;

    editProject(title);
    [wide, tall, gif].forEach((url, index) => {
      addPicture();
      pictureField(index + 1)
        .find('[data-cy="picture-url"]')
        .should("have.focus");
      typeInPicture(index + 1, "url", url);
      pictureField(index + 1)
        .find('[data-cy="picture-preview"]')
        .should("be.visible");
    });
    pictureField(3).find('[data-cy="picture-up"]').click();
    pictureField(2).find('[data-cy="picture-up"]').click();
    expectPictureUrls([gif, wide, tall]);
    pictureField(3).find('[data-cy="picture-remove"]').click();
    expectPictureUrls([gif, wide]); // not the order in which they were added
    saveProject();

    // The cover is the first picture, in the list and in the grid, also after a reload.
    const expectCover = () =>
      adminProject(title).find("img").should("have.attr", "src").and("contain", nameOf(gif));
    expectCover();
    cy.reload();
    expectCover();
    cy.get('[data-cy="view-option"][data-view-option="grid"]').click();
    expectCover();
    editProject(title);
    expectPictureUrls([gif, wide]);

    cy.visit("/");
    openProject(title);
    projectContent(title).find(picturePosition).should("have.text", "1 / 2");
    projectContent(title).find(gifToggle).should("be.visible");
    projectContent(title).find(nextButton).click();
    projectContent(title)
      .find(`${currentPicture} img`)
      .should("have.attr", "src")
      .and("contain", nameOf(wide));
    logFlowMetric("Admin: manage pictures", start);
  });

  it("can remove the last picture", () => {
    const start = performance.now();
    const { title } = visibleA;

    editProject(title);
    pictureField(1).find('[data-cy="picture-remove"]').click();
    projectForm().find('[data-cy="picture-field"]').should("not.exist");
    saveProject();

    cy.reload();
    adminProject(title).should("be.visible").find("img").should("not.exist");
    cy.visit("/");
    openProject(title);
    projectContent(title).should("contain.text", visibleA.description);
    projectContent(title).find(pictureArea).should("not.exist");
    logFlowMetric("Admin: remove the last picture", start);
  });

  it("uses a description for screen readers", () => {
    const start = performance.now();
    const { title } = visibleA;

    editProject(title);
    typeInPicture(1, "description", "The start page of the shop");
    addPicture();
    typeInPicture(2, "url", small);
    saveProject();

    cy.visit("/");
    openProject(title);
    const shown = `${currentPicture} img`;
    projectContent(title).find(shown).should("have.attr", "alt", "The start page of the shop");
    projectContent(title).find(nextButton).click();
    projectContent(title).find(shown).should("have.attr", "alt", `${title}, picture 2 of 2`);
    logFlowMetric("Admin: describe a picture", start);
  });

  it("manages the list with only the keyboard", () => {
    const start = performance.now();
    const { title } = visibleA;
    const part = (position: number, name: string) =>
      pictureField(position).find(`[data-cy="picture-${name}"]`);

    editProject(title);
    projectForm().find('[data-cy="add-picture"]').focus();
    cy.press(SPACE);
    part(2, "url").should("have.focus").type(tall);

    // From the address: description, move up (move down is off for the last one), remove.
    cy.press(TAB);
    part(2, "description").should("have.focus").type("A phone");
    cy.press(TAB);
    part(2, "up").should("have.focus");
    cy.press(SPACE);
    expectPictureUrls([tall, wide]);
    // The picture is now the first, so only its move down button is left.
    part(1, "down").should("have.focus");

    cy.press(TAB);
    part(1, "remove").should("have.focus");
    cy.press(SPACE);
    expectPictureUrls([wide]);
    part(1, "remove").should("have.focus");
    cy.press(SPACE);
    projectForm().find('[data-cy="add-picture"]').should("have.focus");
    logFlowMetric("Admin: manage pictures with the keyboard", start);
  });

  it("refuses wrong addresses at the right picture and keeps everything typed", () => {
    const start = performance.now();
    const { title } = visibleB;
    const saveRequest = cy.stub();
    cy.intercept({ method: "POST", pathname: "/admin" }, (request) => {
      if (request.headers["next-action"]) saveRequest();
    });
    const problemAt = (position: number) =>
      pictureField(position).find('[data-cy="picture-problem"]');
    const elsewhere = "https://example.com/picture.png";

    editProject(title);
    projectForm().find('[name="title"]').clear().type("Typed title");
    typeInPicture(2, "url", "");
    typeInPicture(3, "url", "www.example.com/picture.png");
    typeInPicture(4, "url", elsewhere);
    projectForm().find('[data-cy="save-project"]').click();

    problemAt(2).should("contain.text", "Fill in an address");
    problemAt(3).should("contain.text", "must start with https://");
    problemAt(4).should("contain.text", "cannot load pictures from this place");
    projectForm().find('[data-cy="picture-problem"]').should("have.length", 3);
    pictureField(1).find('[data-cy="picture-problem"]').should("not.exist");
    pictureField(2).find('[data-cy="picture-url"]').should("have.focus");
    projectForm().find('[name="title"]').should("have.value", "Typed title");
    expectPictureUrls([wide, "", "www.example.com/picture.png", elsewhere]);
    cy.then(() => expect(saveRequest).not.to.have.been.called);

    pictureField(2).find('[data-cy="picture-remove"]').click();
    typeInPicture(2, "url", tall);
    problemAt(3).should("be.visible");
    typeInPicture(3, "url", small);
    saveProject();
    cy.then(() => expect(saveRequest).to.have.been.calledOnce);

    cy.reload();
    editProject("Typed title");
    expectPictureUrls([wide, tall, small]);
    logFlowMetric("Admin: wrong picture addresses", start);
  });

  it("asks before closing a changed form", () => {
    const start = performance.now();
    const { title } = visibleB;
    const questions: string[] = [];
    let answer = false;
    cy.on("window:confirm", (question) => {
      questions.push(question);
      return answer;
    });
    const expectQuestions = (count: number) => cy.wrap(questions).should("have.length", count);
    const closeButton = () => cy.get('button[aria-label="Close"]');
    const escape = () => cy.press(Cypress.Keyboard.Keys.ESC);

    // Nothing changed: no question.
    editProject(title);
    closeButton().click();
    projectForm().should("not.exist");
    editProject(title);
    escape();
    projectForm().should("not.exist");
    expectQuestions(0);

    // Changed, and "no": everything stays.
    editProject(title);
    pictureField(2).find('[data-cy="picture-up"]').click();
    closeButton().click();
    expectQuestions(1);
    escape();
    expectQuestions(2);
    expectPictureUrls([gif, wide, tall, small]);

    // Changed, and "yes": the form closes without saving.
    cy.then(() => (answer = true));
    escape();
    projectForm().should("not.exist");
    expectQuestions(3);
    editProject(title);
    expectPictureUrls([wide, gif, tall, small]);
    projectForm().find('[name="duration"]').type(" more");
    closeButton().click();
    projectForm().should("not.exist");
    expectQuestions(4);

    // A successful save asks nothing.
    editProject(title);
    projectForm().find('[name="duration"]').type(" more");
    saveProject();
    expectQuestions(4);
    logFlowMetric("Admin: close a changed form", start);
  });

  it("saves an allowed picture that does not load, with a warning", () => {
    const start = performance.now();
    const { title } = visibleA;
    const gone = "https://res.cloudinary.com/demo/image/upload/gone.png";
    failPictures("gone.png");

    editProject(title);
    addPicture();
    typeInPicture(2, "url", gone);
    pictureField(2)
      .find('[data-cy="picture-warning"]')
      .should("contain.text", "does not load, so visitors will not see it");
    pictureField(1).find('[data-cy="picture-warning"]').should("not.exist");
    saveProject();

    cy.reload();
    editProject(title);
    expectPictureUrls([wide, gone]);
    logFlowMetric("Admin: picture that does not load", start);
  });
});
