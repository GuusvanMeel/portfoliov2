import { windowOfType } from "./windows";

export type GameName = "pinball" | "minesweeper" | "snake";

/** A part of a game, such as "new", "best", "status" or "over". */
export const gamePart = (game: GameName, name: string) =>
  windowOfType(game).find(`[data-cy="game-${name}"]`);

export const expectState = (game: GameName, state: string, timeout = 4_000) =>
  cy
    .get(`[data-cy="game"][data-game="${game}"]`, { timeout })
    .should("have.attr", "data-state", state);

/** The texts of the list of best results. */
export const resultTexts = ($rows: JQuery<HTMLElement>) => [...$rows].map((row) => row.innerText);

/** Makes everything that is random the same, before the page starts. */
export const alwaysRandom = (value: number) => (win: Cypress.AUTWindow) => {
  (win as unknown as typeof globalThis).Math.random = () => value;
};

export const visitDesktop = (onBeforeLoad?: (win: Cypress.AUTWindow) => void) => {
  cy.viewport(1280, 720);
  cy.visit("/", { onBeforeLoad });
  windowOfType("theme-switcher").should("be.visible");
};
