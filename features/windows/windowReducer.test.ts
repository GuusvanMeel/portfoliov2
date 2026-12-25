import { describe, expect, test } from "vitest";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { DisplayProject } from "@/features/projects/types";
import type { WindowManagerState } from "@/features/windows/types";
import {
  contactStartupId,
  initialWindowManagerState,
  themeSwitcherStartupId,
  windowReducer,
} from "@/features/windows/windowReducer";

const project: DisplayProject = testProject({
  versions: [testVersion({ name: "v2" }), testVersion({ name: "v1" })],
});

function open(state: WindowManagerState, id: string) {
  return windowReducer(state, { type: "open", id, appType: "about" });
}

const find = (state: WindowManagerState, id: string) =>
  state.windows.find((window) => window.id === id)!;

describe("initial state", () => {
  test("has the theme switcher in front and active, with the contact window behind it", () => {
    expect(initialWindowManagerState).toEqual({
      windows: [
        {
          id: "theme-switcher-startup",
          type: "theme-switcher",
          minimized: false,
          zIndex: 1,
          versionIndex: 0,
          pictureIndex: 0,
        },
        {
          id: "Contact-startup",
          type: "contact",
          minimized: false,
          zIndex: 0,
          versionIndex: 0,
          pictureIndex: 0,
        },
      ],
      activeWindowId: themeSwitcherStartupId,
      highestZIndex: 1,
    });
  });
});

describe("open", () => {
  test("appends a window at the highest z-index and makes it active", () => {
    const state = open(initialWindowManagerState, "about-1");

    expect(state.windows.at(-1)).toEqual({
      id: "about-1",
      type: "about",
      minimized: false,
      project: undefined,
      versionIndex: 0,
      pictureIndex: 0,
      zIndex: 2,
    });
    expect(state.activeWindowId).toBe("about-1");
    expect(state.highestZIndex).toBe(2);
  });

  test("opens above a window that was just brought to the front", () => {
    let state = windowReducer(initialWindowManagerState, { type: "focus", id: contactStartupId });
    state = open(state, "about-1");

    expect(find(state, "about-1").zIndex).toBeGreaterThan(find(state, contactStartupId).zIndex);
  });

  test("keeps the project for a projects window", () => {
    const state = windowReducer(initialWindowManagerState, {
      type: "open",
      id: "projects-1",
      appType: "projects",
      project,
    });

    expect(state.windows.at(-1)?.project).toEqual(project);
  });

  test("drops a project passed to another app type", () => {
    const state = windowReducer(initialWindowManagerState, {
      type: "open",
      id: "about-1",
      appType: "about",
      project,
    });

    expect(state.windows.at(-1)?.project).toBeUndefined();
  });

  test("throws when a projects window has no project", () => {
    expect(() =>
      windowReducer(initialWindowManagerState, { type: "open", id: "p", appType: "projects" }),
    ).toThrow("Project window requires a project");
  });

  test.each([
    ["open", (state: WindowManagerState) => state],
    ["behind another window", (state: WindowManagerState) => open(state, "about-1")],
    [
      "minimized",
      (state: WindowManagerState) =>
        windowReducer(state, { type: "minimize", id: contactStartupId }),
    ],
  ])("brings an app that is %s to the front instead of opening it again", (_name, prepare) => {
    const position = { x: 300, y: 90 };
    const before = prepare(
      windowReducer(initialWindowManagerState, { type: "move", id: contactStartupId, position }),
    );
    const after = windowReducer(before, { type: "open", id: "contact-2", appType: "contact" });

    expect(after).toEqual(windowReducer(before, { type: "focus", id: contactStartupId }));
    expect(after.windows).toHaveLength(before.windows.length);
    expect(find(after, contactStartupId)).toMatchObject({ minimized: false, position });
    expect(after.activeWindowId).toBe(contactStartupId);
  });

  test("leaves one window after opening the same app ten times", () => {
    let state = initialWindowManagerState;
    for (let i = 0; i < 10; i += 1) state = open(state, `about-${i}`);

    expect(state.windows.filter((window) => window.type === "about")).toHaveLength(1);
  });

  test("opens a closed app as a new window", () => {
    let state = windowReducer(initialWindowManagerState, { type: "close", id: contactStartupId });
    state = windowReducer(state, { type: "open", id: "contact-2", appType: "contact" });

    expect(find(state, "contact-2").position).toBeUndefined();
    expect(state.activeWindowId).toBe("contact-2");
  });

  test("still opens the same project more than once", () => {
    let state = initialWindowManagerState;
    for (const id of ["projects-1", "projects-2"]) {
      state = windowReducer(state, { type: "open", id, appType: "projects", project });
    }

    expect(state.windows.filter((window) => window.type === "projects")).toHaveLength(2);
  });
});

describe("focus", () => {
  test("moves the window above all others, restores it and makes it active", () => {
    let state = open(initialWindowManagerState, "about-1");
    state = windowReducer(state, { type: "minimize", id: contactStartupId });
    state = windowReducer(state, { type: "focus", id: contactStartupId });

    expect(find(state, contactStartupId)).toMatchObject({ minimized: false, zIndex: 3 });
    expect(state.activeWindowId).toBe(contactStartupId);
    expect(state.highestZIndex).toBe(3);
  });

  test("repeated focus keeps raising the z-order", () => {
    let state = open(initialWindowManagerState, "about-1");
    state = windowReducer(state, { type: "focus", id: contactStartupId });
    state = windowReducer(state, { type: "focus", id: "about-1" });

    expect(find(state, "about-1").zIndex).toBeGreaterThan(find(state, contactStartupId).zIndex);
    expect(state.activeWindowId).toBe("about-1");
  });
});

describe("move", () => {
  const position = { x: 120, y: 80 };
  const move = (state: WindowManagerState, id: string, to = position) =>
    windowReducer(state, { type: "move", id, position: to });

  test("changes only the position of that window", () => {
    const before = open(initialWindowManagerState, "about-1");
    const after = move(before, contactStartupId);

    expect(after).toEqual({
      ...before,
      windows: before.windows.map((window) =>
        window.id === contactStartupId ? { ...window, position } : window,
      ),
    });
  });

  test("returns the same state for an equal position or an unknown window", () => {
    const moved = move(initialWindowManagerState, contactStartupId);

    expect(move(moved, contactStartupId, { ...position })).toBe(moved);
    expect(move(moved, "unknown")).toBe(moved);
  });

  test("the position survives minimize and focus, and goes away with the window", () => {
    let state = move(initialWindowManagerState, contactStartupId);
    state = windowReducer(state, { type: "minimize", id: contactStartupId });
    state = windowReducer(state, { type: "focus", id: contactStartupId });
    expect(find(state, contactStartupId).position).toEqual(position);

    state = windowReducer(state, { type: "close", id: contactStartupId });
    state = windowReducer(state, { type: "open", id: "contact-2", appType: "contact" });
    expect(find(state, "contact-2").position).toBeUndefined();
  });
});

const openTwice = () =>
  ["projects-1", "projects-2"].reduce(
    (state, id) => windowReducer(state, { type: "open", id, appType: "projects", project }),
    initialWindowManagerState,
  );

describe("show-version", () => {
  const show = (state: WindowManagerState, id: string, index: number) =>
    windowReducer(state, { type: "show-version", id, index });
  const showPicture = (state: WindowManagerState, id: string, index: number) =>
    windowReducer(state, { type: "show-picture", id, index });

  test("changes only that window, and starts at the first picture", () => {
    const before = showPicture(showPicture(openTwice(), "projects-1", 2), "projects-2", 1);
    const after = show(before, "projects-1", 1);

    expect(after).toEqual({
      ...before,
      windows: before.windows.map((window) =>
        window.id === "projects-1" ? { ...window, versionIndex: 1, pictureIndex: 0 } : window,
      ),
    });
    expect(find(after, "projects-2")).toMatchObject({ versionIndex: 0, pictureIndex: 1 });
  });

  test("changes nothing for the version that is shown, or an unknown window", () => {
    const state = showPicture(show(openTwice(), "projects-1", 1), "projects-1", 2);

    expect(show(state, "projects-1", 1)).toBe(state);
    expect(show(state, "unknown", 1)).toBe(state);
  });

  test("the version survives minimize, focus and move, and goes away with the window", () => {
    let state = show(openTwice(), "projects-1", 1);
    state = windowReducer(state, { type: "minimize", id: "projects-1" });
    state = windowReducer(state, { type: "focus", id: "projects-1" });
    state = windowReducer(state, { type: "move", id: "projects-1", position: { x: 1, y: 2 } });
    expect(find(state, "projects-1").versionIndex).toBe(1);

    state = windowReducer(state, { type: "close", id: "projects-1" });
    state = windowReducer(state, { type: "open", id: "projects-3", appType: "projects", project });
    expect(find(state, "projects-3").versionIndex).toBe(0);
  });
});

describe("show-picture", () => {
  const show = (state: WindowManagerState, id: string, index: number) =>
    windowReducer(state, { type: "show-picture", id, index });

  test("changes only the picture of that window, not the order or the active window", () => {
    const before = openTwice();
    const after = show(before, "projects-1", 2);

    expect(after).toEqual({
      ...before,
      windows: before.windows.map((window) =>
        window.id === "projects-1" ? { ...window, pictureIndex: 2 } : window,
      ),
    });
    expect(find(after, "projects-2").pictureIndex).toBe(0);
  });

  test("the picture survives minimize, focus and move, and goes away with the window", () => {
    let state = show(openTwice(), "projects-1", 2);
    state = windowReducer(state, { type: "minimize", id: "projects-1" });
    state = windowReducer(state, { type: "focus", id: "projects-1" });
    state = windowReducer(state, { type: "move", id: "projects-1", position: { x: 1, y: 2 } });
    expect(find(state, "projects-1").pictureIndex).toBe(2);

    state = windowReducer(state, { type: "close", id: "projects-1" });
    state = windowReducer(state, { type: "open", id: "projects-3", appType: "projects", project });
    expect(find(state, "projects-3").pictureIndex).toBe(0);
  });
});

describe("minimize", () => {
  test("hides the window and clears the active window when it was active", () => {
    const state = windowReducer(initialWindowManagerState, {
      type: "minimize",
      id: themeSwitcherStartupId,
    });

    expect(find(state, themeSwitcherStartupId).minimized).toBe(true);
    expect(state.activeWindowId).toBeNull();
  });

  test("keeps another active window", () => {
    let state = open(initialWindowManagerState, "about-1");
    state = windowReducer(state, { type: "minimize", id: contactStartupId });

    expect(state.activeWindowId).toBe("about-1");
  });
});

describe("close", () => {
  test("removes the window and clears the active window when it was active", () => {
    const state = windowReducer(initialWindowManagerState, {
      type: "close",
      id: themeSwitcherStartupId,
    });

    expect(state.windows.map((window) => window.id)).toEqual([contactStartupId]);
    expect(state.activeWindowId).toBeNull();
  });

  test("keeps another active window", () => {
    let state = open(initialWindowManagerState, "about-1");
    state = windowReducer(state, { type: "close", id: contactStartupId });

    expect(state.windows.map((window) => window.id)).toEqual([themeSwitcherStartupId, "about-1"]);
    expect(state.activeWindowId).toBe("about-1");
  });
});

describe("error windows", () => {
  const message = { title: "Error", body: "Something happened." };
  const place = { x: 30, y: 40 };
  const openErrors = (state: WindowManagerState, ...ids: string[]) =>
    ids.reduce(
      (current, id) => windowReducer(current, { type: "open-error", id, message, position: place }),
      state,
    );
  const three = openErrors(open(initialWindowManagerState, "about-1"), "e1", "e2", "e3");

  test("open in front, in their own place, as many as needed", () => {
    expect(three.windows.filter((window) => window.type === "error")).toHaveLength(3);
    expect(find(three, "e3")).toMatchObject({ message, position: place, minimized: false });
    expect(find(three, "e3").zIndex).toBeGreaterThan(find(three, "e2").zIndex);
    expect(three.activeWindowId).toBe("e3");
  });

  test("closing the active one makes the front one of the others active", () => {
    const e1InFront = windowReducer(three, { type: "focus", id: "e1" });
    const closed = windowReducer(e1InFront, { type: "close", id: "e1" });

    expect(closed.activeWindowId).toBe("e3");
    expect(windowReducer(closed, { type: "close", id: "e3" }).activeWindowId).toBe("e2");
  });

  test("closing the last one leaves no window active", () => {
    const one = openErrors(initialWindowManagerState, "e1");

    expect(windowReducer(one, { type: "close", id: "e1" }).activeWindowId).toBeNull();
  });

  test("closing one behind another window keeps that window active", () => {
    const contactInFront = windowReducer(three, { type: "focus", id: contactStartupId });

    expect(windowReducer(contactInFront, { type: "close", id: "e2" }).activeWindowId).toBe(
      contactStartupId,
    );
  });

  test("close all together, without changing the others", () => {
    const before = open(initialWindowManagerState, "about-1");
    const after = windowReducer(three, { type: "close-errors" });

    expect(after.windows).toEqual(before.windows);
    expect(after.activeWindowId).toBeNull();
    const contactInFront = windowReducer(three, { type: "focus", id: contactStartupId });
    expect(windowReducer(contactInFront, { type: "close-errors" }).activeWindowId).toBe(
      contactStartupId,
    );
  });
});
