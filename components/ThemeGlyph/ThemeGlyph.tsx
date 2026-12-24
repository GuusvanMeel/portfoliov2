"use client";

import type { GlyphName } from "@/features/theme/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";

/** A symbol of the current theme in the colour of the text around it. The button has the name. */
export default function ThemeGlyph({ name }: Readonly<{ name: GlyphName }>) {
  const { width, height, path, sharp } = useThemeDefinition().definition.glyphs[name];

  return (
    <svg
      aria-hidden="true"
      data-glyph={name}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering={sharp ? "crispEdges" : undefined}
      fill="currentColor"
    >
      <path d={path} />
    </svg>
  );
}
