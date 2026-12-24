// Signing in and finding projects in the admin panel.

/** Signs in as the admin and waits for the admin panel. */
export const logIn = () => {
  cy.visit("/admin");
  cy.env(["TEST_ADMIN_EMAIL", "TEST_ADMIN_PASSWORD"]).then(
    ({ TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD }) => {
      cy.get('[name="email"]').type(TEST_ADMIN_EMAIL);
      cy.get('[name="password"]').type(TEST_ADMIN_PASSWORD, { log: false });
    },
  );
  cy.get('button[type="submit"]').click();
  cy.location("pathname").should("eq", "/admin");
  cy.get('[data-cy="create-project"]').should("be.visible");
};

export const adminProject = (title: string) => cy.contains('[data-cy="admin-project"]', title);

export const projectForm = () => cy.get('[data-cy="edit-project-form"]');

/** Opens the form of an existing project. */
export const editProject = (title: string) => {
  adminProject(title).find('[data-cy="edit-project"]').click();
  projectForm().should("be.visible");
};

/** Saves the open form and waits until it is closed. */
export const saveProject = () => {
  projectForm().find('[data-cy="save-project"]').click();
  projectForm().should("not.exist");
};
