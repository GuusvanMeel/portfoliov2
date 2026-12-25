import { messages } from "@/content/en";
import { games } from "@/features/games/games";
import type { FinishedRound } from "@/features/games/types";

/** Minutes only when there are any: "9.4 s" and "2:05.3". */
function formatTime(milliseconds: number) {
  const tenths = Math.round(milliseconds / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = ((tenths % 600) / 10).toFixed(1);

  return minutes === 0 ? messages.games.seconds(seconds) : `${minutes}:${seconds.padStart(4, "0")}`;
}

export const formatPoints = (points: number) => messages.games.points(points);

export const formatResult = ({ game, result }: FinishedRound) =>
  games[game].unit === "time" ? formatTime(result) : formatPoints(result);

export const formatDate = ({ endedAt }: FinishedRound) =>
  new Date(endedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
