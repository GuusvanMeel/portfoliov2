import { useEffect } from "react";
import { keepRoundsOf } from "@/features/games/roundStore";

/** Ends the rounds of windows that are closed, and all rounds when the desktop is gone. */
export function useRoundsOfWindows(windows: readonly { id: string }[]) {
  useEffect(() => keepRoundsOf(windows.map(({ id }) => id)), [windows]);
  useEffect(() => () => keepRoundsOf([]), []);
}
