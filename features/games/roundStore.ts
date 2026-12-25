import type { Round } from "@/features/games/Round";

const rounds = new Map<string, Round<unknown>>();

/** The rounds of a window: those that are there already, or new ones. */
export function roundOf<SomeRound extends Round<unknown>>(
  windowId: string,
  create: () => SomeRound,
): SomeRound {
  const existing = rounds.get(windowId);
  if (existing) return existing as SomeRound;

  const round = create();
  rounds.set(windowId, round);
  return round;
}

/** Ends the rounds of all windows that no longer exist. */
export function keepRoundsOf(windowIds: readonly string[]) {
  for (const [windowId, round] of rounds) {
    if (windowIds.includes(windowId)) continue;

    rounds.delete(windowId);
    round.close();
  }
}
