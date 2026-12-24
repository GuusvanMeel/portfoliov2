import { afterEach, describe, expect, test } from "vitest";
import { cleanup, renderHook } from "vitest-browser-react";
import { testProject, testVersion } from "@/features/projects/projectTestHelpers";
import type { WindowState } from "@/features/windows/types";
import { useWindowManager } from "@/features/windows/useWindowManager";

const project = testProject({
  id: 3,
  versions: [testVersion({ name: "v2" }), testVersion({ name: "v1" })],
});

const contactWindow = (windows: WindowState[]) =>
  windows.find((window) => window.type === "contact");

afterEach(() => {
  cleanup();
});

describe("useWindowManager", () => {
  test("starts with the theme switcher active and the contact window open", async () => {
    const { result } = await renderHook(() => useWindowManager());

    expect(result.current.windows).toHaveLength(2);
    expect(result.current.activeWindowId).toBe("theme-switcher-startup");
  });

  test("opens a window with a type-prefixed id and makes it active", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.openWindow("about"));

    const opened = result.current.windows.at(-1)!;
    expect(opened.id).toMatch(/^about-/);
    expect(result.current.activeWindowId).toBe(opened.id);
  });

  test("opens an app only once", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => {
      result.current.openWindow("about");
      result.current.openWindow("about");
      result.current.openWindow("contact");
    });

    expect(result.current.windows.map((window) => window.type)).toEqual([
      "theme-switcher",
      "contact",
      "about",
    ]);
    expect(result.current.activeWindowId).toBe("Contact-startup");
  });

  test("opens a projects window with the public project fields only", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.openWindow("projects", project));

    const opened = result.current.windows.at(-1)!;
    expect(opened.project).toMatchObject({ id: 3, title: "Portfolio" });
    expect(opened.project).not.toHaveProperty("isVisible");
  });

  test("throws when a projects window is opened without a project", async () => {
    const { result } = await renderHook(() => useWindowManager());

    expect(() => result.current.openWindow("projects")).toThrow(
      "Project window requires a project",
    );
  });

  test("keeps the position of a moved window when it is minimized and restored", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.moveWindow("Contact-startup", { x: 120, y: 80 }));
    await act(() => result.current.minimizeWindow("Contact-startup"));
    await act(() => result.current.focusWindow("Contact-startup"));

    expect(contactWindow(result.current.windows)?.position).toEqual({ x: 120, y: 80 });
  });

  test("remembers the chosen version of a project window", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.openWindow("projects", project));
    const { id, versionIndex } = result.current.windows.at(-1)!;
    expect(versionIndex).toBe(0);

    await act(() => result.current.showPicture(id, 3));
    await act(() => result.current.showVersion(id, 1));
    await act(() => result.current.minimizeWindow(id));
    await act(() => result.current.focusWindow(id));

    expect(result.current.windows.at(-1)).toMatchObject({ id, versionIndex: 1, pictureIndex: 0 });
  });

  test("remembers the current picture of a project window", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.openWindow("projects", project));
    const { id, pictureIndex } = result.current.windows.at(-1)!;
    expect(pictureIndex).toBe(0);

    await act(() => result.current.showPicture(id, 3));
    await act(() => result.current.minimizeWindow(id));
    await act(() => result.current.focusWindow(id));

    expect(result.current.windows.at(-1)).toMatchObject({ id, pictureIndex: 3 });
  });

  test("minimizes, focuses and closes windows", async () => {
    const { result, act } = await renderHook(() => useWindowManager());

    await act(() => result.current.focusWindow("Contact-startup"));
    await act(() => result.current.minimizeWindow("Contact-startup"));
    expect(contactWindow(result.current.windows)?.minimized).toBe(true);
    expect(result.current.activeWindowId).toBeNull();

    await act(() => result.current.focusWindow("Contact-startup"));
    expect(contactWindow(result.current.windows)?.minimized).toBe(false);
    expect(result.current.activeWindowId).toBe("Contact-startup");

    await act(() => result.current.closeWindow("Contact-startup"));
    expect(contactWindow(result.current.windows)).toBeUndefined();
    expect(result.current.windows).toHaveLength(1);
  });
});
