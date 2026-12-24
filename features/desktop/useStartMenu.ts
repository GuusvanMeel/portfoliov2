"use client";

import { useCallback, useRef, useState } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useEscapeKey } from "@/hooks/useEscapeKey";

/** Whether the start menu is open, and where the keyboard focus goes when it closes. */
export function useStartMenu() {
  const [open, setOpen] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggle = useCallback(() => setOpen((current) => !current), []);
  const close = useCallback(() => setOpen(false), []);
  const closeAndReturn = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  // A press outside keeps the focus on what was pressed.
  useClickOutside(areaRef, close, "mousedown");
  useEscapeKey(() => {
    if (open) closeAndReturn();
  });

  return { open, areaRef, buttonRef, toggle, close, closeAndReturn };
}
