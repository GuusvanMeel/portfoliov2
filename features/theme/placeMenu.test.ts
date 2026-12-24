import { describe, expect, test } from "vitest";
import { placeMenu, type Box } from "@/features/theme/placeMenu";

const area: Box = { left: 0, top: 40, right: 1280, bottom: 680 };
const menu = { width: 300, height: 400 };

const buttonAt = (left: number, top: number): Box => ({
  left,
  top,
  right: left + 70,
  bottom: top + 70,
});

describe("placeMenu", () => {
  test("opens right below the button when it fits there", () => {
    expect(placeMenu(buttonAt(200, 100), menu, area)).toEqual({
      left: 200,
      top: 170,
      maxHeight: 510,
    });
  });

  test("opens right above the button when it only fits there", () => {
    expect(placeMenu(buttonAt(200, 500), menu, area)).toEqual({
      left: 200,
      top: 100,
      maxHeight: 460,
    });
  });

  test.each([
    ["below", 150, { left: 200, top: 220, maxHeight: 180 }],
    ["above", 250, { left: 200, top: 40, maxHeight: 210 }],
  ])("takes the side with the most room when it fits on none: %s", (_side, top, expected) => {
    expect(placeMenu(buttonAt(200, top), menu, { ...area, bottom: 400 })).toEqual(expected);
  });

  test("moves to the left until it fits", () => {
    expect(placeMenu(buttonAt(1190, 100), menu, area).left).toBe(980);
  });

  test("starts at the left side when it is wider than the area", () => {
    expect(placeMenu(buttonAt(100, 100), menu, { ...area, right: 250 }).left).toBe(0);
  });

  test("ignores the part of a button that is outside the area", () => {
    expect(placeMenu(buttonAt(-40, 100), menu, area).left).toBe(0);
    expect(placeMenu(buttonAt(200, 650), menu, area)).toEqual({
      left: 200,
      top: 250,
      maxHeight: 610,
    });
  });

  test("stays inside the area and beside its button, wherever the button is", () => {
    const faults: string[] = [];

    for (const bottom of [680, 500, 300]) {
      const space = { ...area, bottom };
      for (let left = 0; left <= 1210; left += 55) {
        for (let top = 40; top <= bottom - 70; top += 15) {
          const button = buttonAt(left, top);
          const place = placeMenu(button, menu, space);
          const end = place.top + Math.min(menu.height, place.maxHeight);

          const inside =
            place.left >= 0 && place.left + 300 <= 1280 && place.top >= 40 && end <= bottom;
          const touches = place.top === button.bottom || end === button.top;
          if (!inside || !touches) faults.push(`${left}, ${top} in ${bottom}`);
        }
      }
    }

    expect(faults).toEqual([]);
  });
});
