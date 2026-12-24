import {
  addPicture,
  adminProject,
  editProject,
  expectOpenVersion,
  expectPictureUrls,
  expectVersionNames,
  logIn,
  openVersion,
  pictureField,
  projectForm,
  saveProject,
  typeInPicture,
  typeInVersion,
  versionButton,
  versionNameField,
  versionProblem,
} from "../support/admin";
import { logFlowMetric } from "../support/logFlowMetric";
import {
  openProject,
  pictureArea,
  projectContent,
  servePictureFixtures,
} from "../support/pictures";
import { seedProjects } from "../support/testData";
import { expectVersion, versionTab, versionTabs } from "../support/versions";

// The versions of a project in the admin panel, and the result on the desktop.

const { visibleA, versions } = seedProjects;
const { title } = versions;
const [v2, v1] = versions.older_versions;
const v3 = versions.version_name;
const descriptionField = '[name="description"]';
const unnamed = "Version without a name";

const nameOf = (url: string) => url.split("/upload/")[1];
const save = () => projectForm().find('[data-cy="save-project"]').click();
const nameProblem = () => projectForm().find('[data-cy="version-name-problem"]');

/** Answers every question of the page and remembers it. */
function answerQuestions(first: boolean) {
  const questions: string[] = [];
  let answer = first;
  cy.on("window:confirm", (question) => {
    questions.push(question);
    return answer;
  });
  return {
    questions,
    answerFromNow: (next: boolean) => cy.then(() => void (answer = next)),
    expectLast: (count: number, text: string) =>
      cy.wrap(questions).should((asked) => {
        expect(asked, "questions").to.have.length(count);
        expect(asked.at(-1)).to.contain(text);
      }),
  };
}

/** Counts the times the form is sent to the server. */
function countSaves() {
  const request = cy.stub();
  cy.intercept({ method: "POST", pathname: "/admin" }, (sent) => {
    if (sent.headers["next-action"]) request();
  });
  return (count: number) => cy.then(() => expect(request.callCount, "saves").to.eq(count));
}

describe("Admin project versions", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.task("resetTestDatabase");
    servePictureFixtures();
    logIn();
  });

  it("adds an empty version and a copy, and shows them on the desktop", () => {
    const start = performance.now();
    const [cover] = visibleA.pictures;
    const [tall] = v1.pictures;

    editProject(visibleA.title);
    versionButton(1, "copy").click();
    expectOpenVersion(1);
    expectVersionNames([unnamed, unnamed]);
    typeInVersion(versionNameField, "v2");
    projectForm().find(descriptionField).should("have.value", visibleA.description);
    typeInVersion(descriptionField, "The copy");
    typeInPicture(1, "url", tall.url);
    openVersion(2);
    typeInVersion(versionNameField, "v1");

    projectForm().find('[data-cy="version-add"]').click();
    expectOpenVersion(1);
    projectForm().find(descriptionField).should("have.value", "");
    typeInVersion(versionNameField, "v3");
    typeInVersion(descriptionField, "Started empty");
    saveProject();

    cy.reload();
    adminProject(visibleA.title).should("contain.text", "3 versions");
    editProject(visibleA.title);
    expectVersionNames(["v3", "v2", "v1"]);
    expectPictureUrls([]);
    openVersion(2);
    expectPictureUrls([tall.url]);
    openVersion(3);
    projectForm().find(descriptionField).should("have.value", visibleA.description);
    expectPictureUrls([cover.url]);

    cy.visit("/");
    openProject(visibleA.title);
    expectVersion(visibleA.title, { name: "v3", description: "Started empty" });
    projectContent(visibleA.title).find(pictureArea).should("not.exist");
    versionTab(visibleA.title, "v2").click();
    expectVersion(visibleA.title, { name: "v2", description: "The copy" });
    versionTab(visibleA.title, "v1").click();
    expectVersion(visibleA.title, { name: "v1", description: visibleA.description });
    logFlowMetric("Admin: add versions", start);
  });

  it("renames, moves and removes versions", () => {
    const start = performance.now();
    const { answerFromNow, expectLast } = answerQuestions(false);

    editProject(title);
    expectVersionNames([v3, v2.name, v1.name]);
    openVersion(2);
    typeInVersion(versionNameField, "2025 redesign");
    versionButton(2, "up").click();
    expectOpenVersion(1);
    expectVersionNames(["2025 redesign", v3, v1.name]);

    versionButton(3, "remove").click();
    expectLast(1, `Remove ${v1.name}?`);
    expectVersionNames(["2025 redesign", v3, v1.name]);
    answerFromNow(true);
    versionButton(3, "remove").click();
    expectLast(2, `Remove ${v1.name}?`);
    expectVersionNames(["2025 redesign", v3]);
    saveProject();

    cy.reload();
    editProject(title);
    expectVersionNames(["2025 redesign", v3]);

    cy.visit("/");
    openProject(title);
    expectVersion(title, { name: "2025 redesign", description: v2.description });
    projectContent(title).find(versionTabs).should("have.length", 2);
    logFlowMetric("Admin: change versions", start);
  });

  it("cannot remove the only version", () => {
    const start = performance.now();

    editProject(visibleA.title);
    for (const part of ["remove", "up", "down"] as const) {
      versionButton(1, part).should("be.disabled");
    }
    versionButton(1, "copy").should("be.enabled").click();
    versionButton(1, "remove").should("be.enabled");
    logFlowMetric("Admin: the only version", start);
  });

  it("keeps what is typed when another version is opened", () => {
    const start = performance.now();

    editProject(title);
    typeInVersion(descriptionField, "Typed in the newest");
    projectForm().find('[name="layout"]').select("mobile");
    openVersion(2);
    projectForm().find(descriptionField).should("have.value", v2.description);
    typeInVersion(descriptionField, "Typed in the second");
    addPicture();
    typeInPicture(1, "url", "https://res.cloudinary.com/half");

    openVersion(1);
    projectForm().find(descriptionField).should("have.value", "Typed in the newest");
    projectForm().find('[name="layout"]').should("have.value", "mobile");
    openVersion(2);
    projectForm().find(descriptionField).should("have.value", "Typed in the second");
    expectPictureUrls(["https://res.cloudinary.com/half"]);
    logFlowMetric("Admin: go between versions", start);
  });

  it("shows the number of versions and the cover of the newest", () => {
    const start = performance.now();

    for (const view of ["list", "grid"]) {
      cy.get(`[data-cy="view-option"][data-view-option="${view}"]`).click();
      adminProject(title)
        .should("contain.text", "3 versions")
        .and("contain.text", versions.tags[0]);
      adminProject(title)
        .find("img")
        .should("have.attr", "src")
        .and("contain", nameOf(versions.pictures[0].url));
      adminProject(visibleA.title).find('[data-cy="version-count"]').should("not.exist");
    }
    logFlowMetric("Admin: number of versions", start);
  });

  it("opens the version with a mistake", () => {
    const start = performance.now();
    const expectSaves = countSaves();

    editProject(title);
    projectForm().find('[name="title"]').clear().type("Typed title");
    openVersion(3);
    typeInPicture(1, "url", "www.example.com/picture.png");
    openVersion(2);
    typeInVersion(versionNameField, "");
    openVersion(1);

    // Two versions are wrong: the topmost opens, and the other one is marked.
    save();
    expectOpenVersion(2);
    nameProblem().should("contain.text", "Give this version a name");
    projectForm().find(versionNameField).should("have.focus");
    versionProblem(3).should("have.text", "1 mistake");

    typeInVersion(versionNameField, v3.toUpperCase());
    save();
    expectOpenVersion(1);
    nameProblem().should("contain.text", "Another version has this name too");
    openVersion(2);
    typeInVersion(versionNameField, "x".repeat(31));
    save();
    expectOpenVersion(2);
    nameProblem().should("contain.text", "Use at most 30 characters");

    typeInVersion(versionNameField, "second");
    nameProblem().should("not.exist");
    save();
    expectOpenVersion(3);
    pictureField(1).find('[data-cy="picture-problem"]').should("contain.text", "https://");
    pictureField(1).find('[data-cy="picture-url"]').should("have.focus");
    expectSaves(0);

    projectForm().find('[name="title"]').should("have.value", "Typed title");
    typeInPicture(1, "url", v1.pictures[0].url);
    saveProject();
    expectSaves(1);
    cy.reload();
    editProject("Typed title");
    expectVersionNames([v3, "second", v1.name]);
    logFlowMetric("Admin: mistakes in versions", start);
  });

  it("asks before saving an empty version", () => {
    const start = performance.now();
    const { answerFromNow, expectLast } = answerQuestions(false);
    const expectSaves = countSaves();

    editProject(title);
    projectForm().find('[data-cy="version-add"]').click();
    typeInVersion(versionNameField, "v4");
    openVersion(2);
    save();
    expectLast(1, "v4 has no description and no pictures");
    expectOpenVersion(1);
    expectSaves(0);

    answerFromNow(true);
    saveProject();
    expectLast(2, "v4 has no description and no pictures");
    expectSaves(1);
    cy.reload();
    editProject(title);
    expectVersionNames(["v4", v3, v2.name, v1.name]);
    logFlowMetric("Admin: save an empty version", start);
  });

  it("keeps every version after a failed save", () => {
    const start = performance.now();

    editProject(title);
    typeInVersion(descriptionField, "Typed in the newest");
    versionButton(3, "copy").click();
    typeInVersion(versionNameField, "copy");
    cy.intercept(
      { method: "POST", pathname: "/admin", headers: { "next-action": /.+/ }, times: 1 },
      { statusCode: 500, body: "forced failure" },
    );
    save();
    projectForm().find('[data-cy="save-error"]').should("be.visible");

    expectVersionNames(["copy", v3, v2.name, v1.name]);
    projectForm().find(descriptionField).should("have.value", v1.description);
    openVersion(2);
    projectForm().find(descriptionField).should("have.value", "Typed in the newest");
    saveProject();
    cy.reload();
    editProject(title);
    expectVersionNames(["copy", v3, v2.name, v1.name]);
    logFlowMetric("Admin: versions after a failed save", start);
  });

  it("asks before closing when only versions were changed", () => {
    const start = performance.now();
    const { questions, answerFromNow, expectLast } = answerQuestions(false);
    const close = () => cy.get('button[aria-label="Close"]').click();

    // Only looking, or changing and undoing, is no change.
    editProject(title);
    openVersion(3);
    versionButton(3, "up").click();
    versionButton(2, "down").click();
    close();
    projectForm().should("not.exist");
    cy.then(() => expect(questions).to.have.length(0));

    editProject(title);
    versionButton(2, "up").click();
    close();
    expectLast(1, "Close without saving?");
    expectVersionNames([v2.name, v3, v1.name]);

    answerFromNow(true);
    close();
    projectForm().should("not.exist");
    editProject(title);
    expectVersionNames([v3, v2.name, v1.name]);
    logFlowMetric("Admin: close with changed versions", start);
  });
});
