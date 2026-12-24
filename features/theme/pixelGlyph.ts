import type { Glyph } from "@/features/theme/types";

/** Makes a symbol from rows of pixels: "#" is drawn, anything else is empty. */
export function pixelGlyph(...rows: string[]): Glyph {
  const path = rows
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map(
        (run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`,
      ),
    )
    .join("");

  return {
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,
    path,
    sharp: true,
  };
}
