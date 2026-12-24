import { afterEach, describe, expect, test, vi } from "vitest";
import { cleanup, renderHook } from "vitest-browser-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** A system setting the test can change. */
function fakeSetting(matches: boolean) {
  const setting = Object.assign(new EventTarget(), { matches });
  vi.spyOn(globalThis.window, "matchMedia").mockImplementation(
    (query) => (expect(query).toContain("prefers-reduced-motion"), setting as MediaQueryList),
  );

  return (next: boolean) => {
    setting.matches = next;
    setting.dispatchEvent(new Event("change"));
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("useReducedMotion", () => {
  test.each([true, false])("starts with the system setting: %s", async (matches) => {
    fakeSetting(matches);
    const { result } = await renderHook(() => useReducedMotion());

    expect(result.current).toBe(matches);
  });

  test("follows a change of the setting", async () => {
    const change = fakeSetting(false);
    const { result, act } = await renderHook(() => useReducedMotion());

    await act(() => change(true));
    expect(result.current).toBe(true);
  });
});
