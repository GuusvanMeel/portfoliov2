import { describe, expect, test } from "vitest";
import { appDefinitions, menuApps } from "@/features/windows/appDefinitions";
import type { Position } from "@/features/windows/types";
import {
  clampWindowPosition,
  getCascade,
  getStartPosition,
  type WindowGeometry,
  type WorkArea,
} from "@/features/windows/windowPlacement";

const desktop: WorkArea = { width: 1440, height: 840 };
const tinyBrowser: WorkArea = { width: 380, height: 400 };

/** A window with a 28 px title bar and two buttons at its right end, like WindowFrame. */
function windowOf(width: number, height: number): WindowGeometry {
  return { width, height, titleBarBottom: 32, grabLeft: 4, grabRight: width - 60 };
}

const contact = windowOf(360, 500);
const project = windowOf(818, 628);

const overlap = (start: number, size: number, available: number) =>
  Math.min(start + size, available) - Math.max(start, 0);

function visibleShare({ x, y }: Position, window: WindowGeometry, area: WorkArea) {
  const visible = overlap(x, window.width, area.width) * overlap(y, window.height, area.height);
  const possible = Math.min(window.width, area.width) * Math.min(window.height, area.height);

  return visible / possible;
}

describe("getCascade", () => {
  const size = { width: 340, height: 170 };

  test("gives every next window the same step to the right and down", () => {
    const places = getCascade(10, size, desktop);

    expect(places).toHaveLength(10);
    places.slice(1).forEach(({ x, y }, index) => {
      expect([x - places[index].x, y - places[index].y]).toEqual([28, 28]);
    });
  });

  test("puts the row in the middle, completely on the smallest desktop", () => {
    const area = { width: 1280, height: 640 };
    const places = getCascade(10, size, area);
    const [first, last] = [places[0], places[9]];

    expect(first.x).toBe(area.width - (last.x + size.width));
    expect(first.y).toBe(area.height - (last.y + size.height));
    expect(first.y).toBeGreaterThan(0);
  });

  test("starts at the top left when the browser is too small", () => {
    expect(getCascade(10, size, tinyBrowser)[0]).toEqual({ x: 0, y: 0 });
  });
});

describe("getStartPosition", () => {
  test("starts at a quarter of the width, or 40 px from the right", () => {
    expect(getStartPosition({ from: "left", share: 0.25 }, 360, desktop)).toEqual({
      x: 360,
      y: 12,
    });
    expect(getStartPosition({ from: "right", distance: 40 }, 360, desktop)).toEqual({
      x: 1040,
      y: 12,
    });
  });

  test("does not start left of a small browser window", () => {
    expect(getStartPosition({ from: "right", distance: 40 }, 360, tinyBrowser)).toEqual({
      x: 0,
      y: 12,
    });
  });

  test.each([1280, 1440, 1920])("keeps the apps and project icons apart at %i px", (width) => {
    const iconsRight = 110;
    const minDrawnWidth = 280;
    const ranges = menuApps
      .map((app) => {
        const { startPlace, width: defined } = appDefinitions[app];
        const drawn = Math.max(Number(defined), minDrawnWidth);
        const { x } = getStartPosition(startPlace, drawn, { width, height: 660 });

        return { left: x, right: x + drawn };
      })
      .sort((a, b) => a.left - b.left);

    expect(ranges[0].left).toBeGreaterThan(iconsRight);
    expect(ranges[1].left).toBeGreaterThan(ranges[0].right);
    expect(ranges[2].left).toBeGreaterThan(ranges[1].right);
    expect(ranges[2].right).toBeLessThanOrEqual(width);
  });
});

describe("clampWindowPosition", () => {
  test("keeps an allowed position as it is", () => {
    for (const position of [
      { x: 300, y: 100 },
      { x: -100, y: 0 },
      { x: 1200, y: 40 },
      { x: 500, y: 550 },
    ]) {
      expect(clampWindowPosition(position, contact, desktop)).toEqual(position);
    }
  });

  test.each([
    ["left", { x: -900, y: 100 }, { x: -180, y: 100 }],
    ["right", { x: 3000, y: 100 }, { x: 1260, y: 100 }],
    ["bottom", { x: 300, y: 3000 }, { x: 300, y: 590 }],
    ["top", { x: 300, y: -900 }, { x: 300, y: 0 }],
  ])("stops at the %s limit", (_edge, wanted, expected) => {
    expect(clampWindowPosition(wanted, contact, desktop)).toEqual(expected);
  });

  test("counts the total area in a corner, not half per direction", () => {
    // A quarter of the width is off screen, so only a third of the height may be.
    const partly = clampWindowPosition({ x: 1170, y: 3000 }, contact, desktop);
    expect(partly.x).toBe(1170);
    expect(visibleShare(partly, contact, desktop)).toBeCloseTo(0.5);
    expect(partly.y).toBeCloseTo(840 - 500 * (2 / 3));

    for (const x of [-3000, 3000]) {
      const corner = clampWindowPosition({ x, y: 3000 }, contact, desktop);
      expect(visibleShare(corner, contact, desktop)).toBeCloseTo(0.5);
    }
  });

  test("keeps 24 px of the grab area in view when buttons fill the visible half", () => {
    const narrow = { ...windowOf(100, 150), grabRight: 40 };

    expect(clampWindowPosition({ x: -500, y: 0 }, narrow, desktop).x).toBe(-16);
  });

  test("keeps the whole title bar height above the taskbar", () => {
    // Half of this window is less high than its title bar.
    const flat = windowOf(400, 40);

    expect(clampWindowPosition({ x: 300, y: 3000 }, flat, desktop).y).toBe(840 - 32);
  });

  test("measures a window that does not fit by what could be visible", () => {
    const left = clampWindowPosition({ x: -3000, y: 0 }, project, tinyBrowser);
    const down = clampWindowPosition({ x: 0, y: 3000 }, project, tinyBrowser);

    expect(left.x).toBe(380 / 2 - 818);
    expect(down.y).toBe(400 / 2);
  });

  test("keeps the title bar at the top when there is no room for it", () => {
    const position = clampWindowPosition({ x: 0, y: 300 }, contact, { width: 300, height: 20 });

    expect(position.y).toBe(0);
  });

  test("holds everywhere, changes nothing the second time and never jumps", () => {
    const step = 40;
    let checked = 0;

    for (const window of [windowOf(280, 150), windowOf(280, 250), contact, project]) {
      for (const area of [desktop, { width: 700, height: 400 }, tinyBrowser]) {
        for (let x = -1200; x <= 2000; x += step) {
          let previous: Position | null = null;

          for (let y = -400; y <= 1200; y += step) {
            const position = clampWindowPosition({ x, y }, window, area);
            const again = clampWindowPosition(position, window, area);
            const grabWidth = overlap(
              position.x + window.grabLeft,
              window.grabRight - window.grabLeft,
              area.width,
            );

            const valid =
              visibleShare(position, window, area) > 0.5 - 1e-9 &&
              position.y >= 0 &&
              position.y + window.titleBarBottom <= area.height + 1e-9 &&
              grabWidth > 24 - 1e-9 &&
              Math.abs(again.x - position.x) + Math.abs(again.y - position.y) < 1e-6 &&
              (!previous || Math.abs(position.y - previous.y) <= step + 1e-9);

            if (!valid) expect.fail(JSON.stringify({ x, y, window, area, position }));
            previous = position;
            checked += 1;
          }
        }
      }
    }

    expect(checked).toBeGreaterThan(30_000);
  });
});
