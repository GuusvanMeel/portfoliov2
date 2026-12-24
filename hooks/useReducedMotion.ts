"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const setting = globalThis.window.matchMedia(query);
  setting.addEventListener("change", onChange);

  return () => setting.removeEventListener("change", onChange);
}

/** True when the visitor asks their system for less motion. Follows changes of that setting. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => globalThis.window.matchMedia(query).matches,
    () => false, // the server does not know the setting
  );
}
