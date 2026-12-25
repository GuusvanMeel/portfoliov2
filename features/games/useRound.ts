import { useEffect, useState, useSyncExternalStore } from "react";
import type { Round } from "@/features/games/Round";
import { roundOf } from "@/features/games/roundStore";

type ViewOf<SomeRound> = SomeRound extends Round<infer View> ? View : never;

/**
 * The rounds of a window, and what they look like now. A running round waits when the window is not in
 * front, is not drawn, or the page is hidden.
 */
export function useRound<SomeRound extends Round<unknown>>(
  windowId: string,
  active: boolean,
  create: () => SomeRound,
) {
  const [round] = useState(() => roundOf(windowId, create));
  const snapshot = useSyncExternalStore(round.subscribe, round.getSnapshot, round.getSnapshot);

  useEffect(() => {
    const look = () => (active && !document.hidden ? round.enter() : round.leave());

    look();
    document.addEventListener("visibilitychange", look);
    return () => {
      document.removeEventListener("visibilitychange", look);
      round.leave();
    };
  }, [round, active]);

  return { round, snapshot: snapshot as ReturnType<Round<ViewOf<SomeRound>>["getSnapshot"]> };
}
