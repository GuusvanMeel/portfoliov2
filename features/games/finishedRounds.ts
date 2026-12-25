import type { FinishedRound } from "@/features/games/types";

type Receiver = (round: FinishedRound) => void;

const receivers = new Set<Receiver>();

/** Called by a game, once for every round that counts. A game does not know who listens. */
export function reportRound(round: FinishedRound) {
  for (const receiver of receivers) {
    try {
      receiver(round);
    } catch (error) {
      // The game and the other receivers have nothing to do with this fault.
      console.error(error);
    }
  }
}

/** Gives every finished round of every game to `receiver`. Returns how to stop that. */
export function onRoundFinished(receiver: Receiver) {
  receivers.add(receiver);

  return () => {
    receivers.delete(receiver);
  };
}
