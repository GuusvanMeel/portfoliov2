import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Position } from "@/features/windows/types";
import { clampToLayer } from "@/features/windows/windowPlacement";

type WindowDragOptions = {
  position: Position;
  onDragEnd: (position: Position) => void;
};

function isGrabArea(target: EventTarget) {
  return (
    target instanceof Element &&
    target.closest(".window-title-bar") !== null &&
    target.closest("button") === null
  );
}

/** Where a dragged window would be when it is released, and its size. */
type DragBox = Position & { width: number; height: number };

/** Dragging a window by its title bar. `dragBox` is null when the window is not dragged. */
export function useWindowDrag({ position, onDragEnd }: WindowDragOptions) {
  const [dragBox, setDragBox] = useState<DragBox | null>(null);
  const activeDrag = useRef<AbortController | null>(null);

  useEffect(() => () => activeDrag.current?.abort(), []);

  function onPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || !isGrabArea(event.target)) return;

    activeDrag.current?.abort();
    const listeners = new AbortController();
    activeDrag.current = listeners;

    const element = event.currentTarget;
    const { pointerId, clientX, clientY } = event;
    // Where the pointer wants the window, before limits. Null until the pointer really moves.
    let wanted: Position | null = null;

    const showGhost = () => {
      if (!wanted) return;
      const { offsetWidth: width, offsetHeight: height } = element;
      setDragBox({ ...clampToLayer(wanted, element), width, height });
    };

    const end = () => {
      listeners.abort();
      if (!wanted) return;
      setDragBox(null);
      onDragEnd(clampToLayer(wanted, element));
    };

    const move = (moved: PointerEvent) => {
      if (moved.pointerId !== pointerId) return;
      // The button was released where the browser could not report it.
      if (moved.buttons === 0) return end();

      const deltaX = moved.clientX - clientX;
      const deltaY = moved.clientY - clientY;
      if (!wanted && deltaX === 0 && deltaY === 0) return;

      wanted = { x: position.x + deltaX, y: position.y + deltaY };
      showGhost();
    };

    const release = (released: PointerEvent) => {
      if (released.pointerId === pointerId) end();
    };

    const options = { signal: listeners.signal };
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", release, options);
    window.addEventListener("blur", end, options);
    window.addEventListener("resize", showGhost, options);
  }

  return { dragBox, onPointerDown };
}
