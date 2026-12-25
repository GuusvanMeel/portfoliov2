import { messages } from "@/content/en";
import { readBestResults } from "@/features/games/bestResults";
import { formatDate, formatResult } from "@/features/games/formatResult";
import type { FinishedRound, GameId } from "@/features/games/types";
import styles from "./GameFrame.module.css";

type BestResultsProps = Readonly<{
  game: GameId;
  level: string;
  /** The round that just ended, which is marked in the list. */
  latest: FinishedRound | null;
}>;

export const isSameRound = (one: FinishedRound, two: FinishedRound | null) =>
  one.endedAt === two?.endedAt && one.result === two.result;

export default function BestResults({ game, level, latest }: BestResultsProps) {
  const results = readBestResults(game, level);
  if (results.length === 0) return <p>{messages.games.noResults}</p>;

  return (
    <table className={styles.results}>
      <tbody>
        {results.map((round, index) => {
          const isNew = isSameRound(round, latest);

          return (
            <tr
              key={`${round.endedAt}-${index}`}
              data-cy="best-result"
              data-new={isNew ? "" : undefined}
              className={isNew ? styles.newResult : undefined}
            >
              <th scope="row">{index + 1}.</th>
              <td>{formatResult(round)}</td>
              <td>{formatDate(round)}</td>
              {isNew && <td>{messages.games.newResult}</td>}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
