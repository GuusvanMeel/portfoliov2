"use client";

import { useRef, type FocusEvent } from "react";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useEscapeKey } from "@/hooks/useEscapeKey";

type MenuOptions = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** When a menu opens and closes, and where the keyboard focus goes. */
export function useMenu({ open, onOpenChange }: MenuOptions) {
  /** Around the button and its menu. A press or focus inside it does not close the menu. */
  const areaRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const toggle = () => onOpenChange(!open);
  const close = () => {
    if (open) onOpenChange(false);
  };
  const closeAndReturn = () => {
    close();
    buttonRef.current?.focus();
  };

  /** For the same element as `areaRef`. Without a next element the visitor went to another program. */
  const onBlur = ({ relatedTarget }: FocusEvent) => {
    if (relatedTarget && !areaRef.current?.contains(relatedTarget)) close();
  };

  // A press outside keeps the focus on what was pressed.
  useClickOutside(areaRef, close, "pointerdown");
  useEscapeKey(() => {
    if (open) closeAndReturn();
  });

  return { areaRef, buttonRef, onBlur, toggle, close, closeAndReturn };
}
