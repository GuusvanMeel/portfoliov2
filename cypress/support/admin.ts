// Signing in and finding projects in the admin panel.

/**
 * Opens the admin panel as the admin. Signs in once per test file and uses that session again,
 * because Supabase limits the number of sign-ins. Signing in itself is tested in authorization.cy.ts.
 */
export const logIn = () => {
  cy.session("admin", () => {
    cy.visit("/admin");
    cy.env(["TEST_ADMIN_EMAIL", "TEST_ADMIN_PASSWORD"]).then(
      ({ TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD }) => {
        cy.get('[name="email"]').type(TEST_ADMIN_EMAIL);
        cy.get('[name="password"]').type(TEST_ADMIN_PASSWORD, { log: false });
      },
    );
    cy.get('button[type="submit"]').click();
    cy.location("pathname").should("eq", "/admin");
  });

  cy.visit("/admin");
  cy.location("pathname").should("eq", "/admin");
  cy.get('[data-cy="create-project"]').should("be.visible");
};

export const adminProject = (title: string) => cy.contains('[data-cy="admin-project"]', title);

export const projectForm = () => cy.get('[data-cy="edit-project-form"]');

/** Opens the form of an existing project. */
export const editProject = (title: string) => {
  adminProject(title).find('[data-cy="edit-project"]').click();
  // The form is longer than the screen, so look at its first field.
  projectForm().find('[name="title"]').should("be.visible");
};

/** The nth picture in the open form, counted from 1. */
export const pictureField = (position: number) =>
  projectForm()
    .find('[data-cy="picture-field"]')
    .eq(position - 1);

/** Replaces what is typed in a field of a picture. Without delay: addresses are long. */
export const typeInPicture = (position: number, field: "url" | "description", text: string) => {
  pictureField(position).find(`[data-cy="picture-${field}"]`).clear();
  if (text) pictureField(position).find(`[data-cy="picture-${field}"]`).type(text, { delay: 0 });
};

export const addPicture = () => projectForm().find('[data-cy="add-picture"]').click();

/** Checks the addresses in the open form, in their order. */
export const expectPictureUrls = (urls: string[]) =>
  projectForm()
    .find('[data-cy="picture-field"]')
    .should("have.length", urls.length)
    .then(($fields) =>
      $fields.toArray().map((field) => field.querySelector<HTMLInputElement>("input")!.value),
    )
    .should("deep.eq", urls);

/** Saves the open form and waits until it is closed. */
export const saveProject = () => {
  projectForm().find('[data-cy="save-project"]').click();
  projectForm().should("not.exist");
};

// Versions in the open form, counted from 1: the first is the newest.

const versionItem = (position: number) =>
  projectForm()
    .find('[data-cy="version-item"]')
    .eq(position - 1);

export const versionButton = (position: number, part: "up" | "down" | "copy" | "remove") =>
  versionItem(position).find(`[data-cy="version-${part}"]`);

/** Shows the fields of a version. */
export const openVersion = (position: number) => {
  versionItem(position).find('[data-cy="version-open"]').click();
  expectOpenVersion(position);
};

export const expectOpenVersion = (position: number) =>
  projectForm()
    .find('[data-cy="version-item"][data-open="true"]')
    .should("have.length", 1)
    .and(($open) => expect($open.index() + 1, "open version").to.eq(position));

export const versionProblem = (position: number) =>
  versionItem(position).find('[data-cy="version-problems"]');

/** Replaces the text of a field of the open version. */
export const typeInVersion = (field: string, text: string) => {
  projectForm().find(field).clear();
  if (text) projectForm().find(field).type(text, { delay: 0 });
};

export const versionNameField = '[data-cy="version-name"]';

/** Checks the names in the open form, from the newest to the oldest. */
export const expectVersionNames = (names: string[]) =>
  projectForm()
    .find('[data-cy="version-open"]')
    .should(($buttons) => {
      const shown = $buttons.toArray().map((button) => button.querySelector("span")!.textContent);
      expect(shown, "versions").to.deep.eq(names);
    });
