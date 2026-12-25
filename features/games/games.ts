import { gameIds, type GameFacts, type GameId } from "@/features/games/types";

export const games: Record<GameId, GameFacts> = {
  pinball: { levels: ["normal"], better: "more", unit: "points", rules: 1 },
  minesweeper: {
    levels: ["beginner", "intermediate", "expert"],
    better: "less",
    unit: "time",
    rules: 1,
  },
  snake: { levels: ["normal"], better: "more", unit: "points", rules: 1 },
};

export const isGame = (name: string): name is GameId => gameIds.includes(name as GameId);

/** The picture of a game, the same in every style. */
export const gameIcon = (game: GameId) => `/icons/games/${game}.png`;
