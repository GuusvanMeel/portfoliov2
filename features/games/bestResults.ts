import { onRoundFinished } from "@/features/games/finishedRounds";
import { games } from "@/features/games/games";
import type { FinishedRound, GameId } from "@/features/games/types";

export const longestList = 5;

const storageKey = (game: GameId, level: string) => `best-results:${game}:${level}`;

/** Lists that this browser does not want to store. They stay until the page is closed. */
const unsaved = new Map<string, FinishedRound[]>();

const isAmount = (value: unknown) => Number.isSafeInteger(value) && (value as number) > 0;

function isRoundOf(game: GameId, level: string, value: unknown): value is FinishedRound {
  const round = value as Partial<FinishedRound> | null;

  return (
    typeof round === "object" &&
    round !== null &&
    round.game === game &&
    round.level === level &&
    round.rules === games[game].rules &&
    isAmount(round.result) &&
    isAmount(round.playedMs) &&
    typeof round.endedAt === "string" &&
    !Number.isNaN(Date.parse(round.endedAt))
  );
}

/** Best first. Of two equal results the oldest stays above. */
function sortRounds(game: GameId, rounds: FinishedRound[]) {
  const direction = games[game].better === "more" ? -1 : 1;

  return rounds
    .toSorted(
      (one, two) =>
        (one.result - two.result) * direction || Date.parse(one.endedAt) - Date.parse(two.endedAt),
    )
    .slice(0, longestList);
}

/** The best rounds on this computer, best first. What cannot be read is left out. */
export function readBestResults(game: GameId, level: string): FinishedRound[] {
  const key = storageKey(game, level);
  const kept = unsaved.get(key);
  if (kept) return kept;

  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return sortRounds(
      game,
      stored.filter((value) => isRoundOf(game, level, value)),
    );
  } catch {
    return [];
  }
}

/** Adds a round when it is good enough. The list is read again: another tab may have changed it. */
export function saveResult(round: FinishedRound) {
  const key = storageKey(round.game, round.level);
  const list = sortRounds(round.game, [...readBestResults(round.game, round.level), round]);

  try {
    localStorage.setItem(key, JSON.stringify(list));
    unsaved.delete(key);
  } catch {
    unsaved.set(key, list);
  }
}

onRoundFinished(saveResult);
