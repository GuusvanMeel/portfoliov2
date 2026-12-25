"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Direction = "back" | "forward";

/** Parts of pixels are no reason to scroll. */
const tolerance = 1;

/**
 * A row of items that scrolls sideways when they do not fit. `barRef` is the full width; `rowRef` is
 * the part that scrolls and may be narrower, to leave room for arrows. The only child of `rowRef`
 * holds the items. The chosen item is kept in view, until the visitor scrolls away from it.
 */
export function useRowScroll(chosen: number) {
  const barRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  /** Whether the visitor still has the chosen item in view. */
  const showsChosen = useRef(true);
  /** The widths of the row and its items when the chosen item was last kept in view. */
  const knownWidths = useRef("");
  const [state, setState] = useState({
    overflows: false,
    canGoBack: false,
    canGoForward: false,
  });

  const measure = useCallback(() => {
    const bar = barRef.current;
    const row = rowRef.current;
    if (!bar || !row) return;

    const end = row.scrollWidth - row.clientWidth;
    const next = {
      // Compared with the full width: the arrows make the row narrower, and must not decide
      // about themselves.
      overflows: row.scrollWidth > bar.clientWidth,
      canGoBack: row.scrollLeft > tolerance,
      canGoForward: row.scrollLeft < end - tolerance,
    };
    setState((current) =>
      current.overflows === next.overflows &&
      current.canGoBack === next.canGoBack &&
      current.canGoForward === next.canGoForward
        ? current
        : next,
    );
  }, []);

  const widths = () =>
    `${rowRef.current?.clientWidth} ${rowRef.current?.firstElementChild?.clientWidth}`;

  const items = () => [...(rowRef.current?.firstElementChild?.children ?? [])];

  /** How far an item sticks out of the row: negative on the left, positive on the right. */
  const hiddenPart = (item: Element) => {
    const row = rowRef.current!.getBoundingClientRect();
    const { left, right } = item.getBoundingClientRect();
    if (left < row.left) return left - row.left;
    return Math.max(0, right - row.right);
  };

  /**
   * Brings an item completely into view. Only scrolls the row: `scrollIntoView` could also move the
   * desktop around it.
   */
  const reveal = useCallback(
    (index: number) => {
      const all = items();
      const row = rowRef.current;
      if (!all[index] || !row) return;

      const hidden = hiddenPart(all[index]);
      // The first and the last go to the very end, so no empty space is left to scroll to.
      if (hidden < 0) row.scrollLeft = index === 0 ? 0 : row.scrollLeft + Math.floor(hidden);
      else if (hidden > 0)
        row.scrollLeft =
          index === all.length - 1 ? row.scrollWidth : row.scrollLeft + Math.ceil(hidden);
      measure();
    },
    [measure],
  );

  /** Brings the next item that is not completely in view on that side into view. */
  function go(direction: Direction) {
    const all = items();
    const index =
      direction === "forward"
        ? all.findIndex((item) => hiddenPart(item) > tolerance)
        : all.findLastIndex((item) => hiddenPart(item) < -tolerance);
    if (index >= 0) reveal(index);
  }

  useLayoutEffect(() => {
    measure();
    reveal(chosen);
    showsChosen.current = true;
    knownWidths.current = widths();
  }, [chosen, state.overflows, measure, reveal]);

  // Another style, or a font that loads late, gives the items another width. That must not take
  // away the place a visitor scrolled to.
  useEffect(() => {
    const row = rowRef.current;
    if (!barRef.current || !row) return;

    const observer = new ResizeObserver(() => {
      knownWidths.current = widths();
      measure();
      if (showsChosen.current) reveal(chosen);
    });
    for (const element of [barRef.current, row, row.firstElementChild]) {
      if (element) observer.observe(element);
    }
    const handleScroll = () => {
      const item = items()[chosen];
      // With other widths it was not the visitor who moved the item. The browser reports a scroll
      // before it calls the observer, which then brings the item back into view.
      if (item && widths() === knownWidths.current) {
        showsChosen.current = Math.abs(hiddenPart(item)) <= tolerance;
      }
      measure();
    };
    row.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", handleScroll);
    };
  }, [chosen, measure, reveal]);

  return { barRef, rowRef, ...state, go, reveal };
}
