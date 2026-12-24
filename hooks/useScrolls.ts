"use client";

import { useEffect, useRef, useState } from "react";

/** Whether the content of a box is higher than the box, so it can be scrolled. */
export function useScrolls<Box extends HTMLElement>() {
  const ref = useRef<Box>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;

    const observer = new ResizeObserver(() => setScrolls(box.scrollHeight > box.clientHeight));
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);

    return () => observer.disconnect();
  }, []);

  return { ref, scrolls };
}
