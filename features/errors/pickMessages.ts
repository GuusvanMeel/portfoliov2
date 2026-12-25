import type { ErrorMessage } from "@/features/windows/types";

/** How many messages of a series are about the kind of system the visitor chose. */
const leastOwn = 2;

function shuffle<Item>(items: readonly Item[]): Item[] {
  const shuffled = [...items];

  for (let last = shuffled.length - 1; last > 0; last -= 1) {
    const other = Math.floor(Math.random() * (last + 1));
    [shuffled[last], shuffled[other]] = [shuffled[other], shuffled[last]];
  }

  return shuffled;
}

/** Different messages in a random order. `own` is empty for systems without messages of their own. */
export function pickMessages(
  general: readonly ErrorMessage[],
  own: readonly ErrorMessage[],
  count: number,
): ErrorMessage[] {
  const shuffledOwn = shuffle(own);
  const certain = shuffledOwn.slice(0, leastOwn);
  const others = shuffle([...general, ...shuffledOwn.slice(leastOwn)]);

  return shuffle([...certain, ...others.slice(0, count - certain.length)]);
}
