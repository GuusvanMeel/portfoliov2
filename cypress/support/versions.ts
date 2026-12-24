// The versions of a project in its window.

import { projectContent } from "./pictures";
import { rectOf } from "./windows";

export const versionRow = '[data-cy="version-row"]';
export const versionTabs = '[data-cy="version-tab"]';
export const chosenTab = '[data-cy="version-tab"][aria-selected="true"]';
export const description = '[data-cy="description"]';

/** The buttons at the end of a row that is too narrow. */
export const rowBack = '[data-cy="version-back"]';
export const rowForward = '[data-cy="version-forward"]';

export const versionTab = (title: string, name: string) =>
  projectContent(title).contains(versionTabs, name);

/** The version that is chosen, and that its text is shown. */
export function expectVersion(title: string, version: { name: string; description: string }) {
  projectContent(title).find(chosenTab).should("have.length", 1).and("have.text", version.name);
  projectContent(title).find(description).should("have.text", version.description);
}

/** Checks that a tab is completely inside the visible part of its row. */
export const expectTabInView = (title: string, name: string) =>
  versionTab(title, name).should(($tab) => {
    const row = $tab.closest('[role="tablist"]')[0].parentElement!.getBoundingClientRect();
    const tab = rectOf($tab);
    expect(tab.left, `left side of ${name}`).to.be.at.least(row.left - 1);
    expect(tab.right, `right side of ${name}`).to.be.at.most(row.right + 1);
  });
