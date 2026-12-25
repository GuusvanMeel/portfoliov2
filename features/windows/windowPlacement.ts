import type { Position } from "@/features/windows/types";

export type WindowGeometry = {
  width: number;
  height: number;
  /**
   * Distances from the top left of the window. The grab area is the part of the title bar between
   * the buttons on its left and those on its right.
   */
  titleBarBottom: number;
  grabLeft: number;
  grabRight: number;
};

/** Where a window opens: at a share of the browser width, or at a distance from the right side. */
export type StartPlace = { from: "left"; share: number } | { from: "right"; distance: number };

export type WorkArea = { width: number; height: number };

/** Part of a window's area that always stays on screen. */
export const minVisibleShare = 0.5;
/** Pixels of the grab area that always stay on screen, so a window can be dragged back. */
export const minVisibleGrabWidth = 24;

/** A project window just fits on a screen of 720 px. */
const startTop = 12;

/** `width` is the width the window is drawn with, which can be more than its definition says. */
export function getStartPosition(place: StartPlace, width: number, area: WorkArea): Position {
  const x =
    place.from === "right"
      ? Math.max(0, area.width - width - place.distance)
      : Math.round(area.width * place.share); // on whole pixels, so the window stays sharp

  return { x, y: startTop };
}

/** How far every next window of a row stands to the right of the one before, and below it. */
const cascadeStep = 28;

/** The places of a row of windows, each further right and down. The row is in the middle. */
export function getCascade(
  count: number,
  size: { width: number; height: number },
  area: WorkArea,
): Position[] {
  const length = (count - 1) * cascadeStep;
  const left = Math.max(0, Math.round((area.width - size.width - length) / 2));
  const top = Math.max(0, Math.round((area.height - size.height - length) / 2));

  return Array.from({ length: count }, (_, index) => ({
    x: left + index * cascadeStep,
    y: top + index * cascadeStep,
  }));
}

/** When the range is empty, the lower bound wins. */
function limit(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

/**
 * Nearest usable position for a window. Sideways comes first; how far the window may go down
 * depends on how much of its width is still visible, because the limit is on the total area.
 */
export function clampWindowPosition(
  wanted: Position,
  window: WindowGeometry,
  area: WorkArea,
): Position {
  // A window that does not fit is measured by the largest part that could be visible.
  const minWidth = minVisibleShare * Math.min(window.width, area.width);

  const x = limit(
    wanted.x,
    Math.max(minWidth - window.width, minVisibleGrabWidth - window.grabRight),
    Math.min(area.width - minWidth, area.width - window.grabLeft - minVisibleGrabWidth),
  );

  const visibleWidth = Math.min(x + window.width, area.width) - Math.max(x, 0);
  const minHeight = (minWidth * Math.min(window.height, area.height)) / visibleWidth;

  const y = limit(
    wanted.y,
    0,
    Math.min(area.height - minHeight, area.height - window.titleBarBottom),
  );

  return { x, y };
}

export function measureWindow(element: HTMLElement): WindowGeometry {
  const frame = element.getBoundingClientRect();
  const titleBar = element.querySelector(".window-title-bar")!;
  const bar = titleBar.getBoundingClientRect();
  const middle = (bar.left + bar.right) / 2;
  const buttons = [...titleBar.querySelectorAll("button")].map((button) =>
    button.getBoundingClientRect(),
  );
  const onLeft = buttons.filter((button) => button.right <= middle).map((button) => button.right);
  const onRight = buttons.filter((button) => button.right > middle).map((button) => button.left);

  return {
    width: frame.width,
    height: frame.height,
    titleBarBottom: bar.bottom - frame.top,
    grabLeft: Math.max(bar.left, ...onLeft) - frame.left,
    grabRight: Math.min(bar.right, ...onRight) - frame.left,
  };
}

/** Limits a position with the current sizes of the window and the layer it is in. */
export function clampToLayer(wanted: Position, element: HTMLElement): Position {
  const { width, height } = element.parentElement!.getBoundingClientRect();

  return clampWindowPosition(wanted, measureWindow(element), { width, height });
}
