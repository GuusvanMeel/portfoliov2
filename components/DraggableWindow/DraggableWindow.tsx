"use client";

import { Rnd } from "react-rnd";
import { useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import type { Position } from "@/features/windows/types";
import { useWindowDrag } from "@/features/windows/useWindowDrag";
import {
  clampToLayer,
  getStartPosition,
  type StartPlace,
} from "@/features/windows/windowPlacement";
import styles from "./DraggableWindow.module.css";

type DraggableWindowProps = {
  children: ReactNode;
  width: number;
  height: number;
  zIndex: number;
  /** Undefined until the window has reported its first position through `onMove`. */
  position?: Position;
  onFocus: () => void;
  onMove: (position: Position) => void;
  startPlace: StartPlace;
};

const minWidth = 280;
const minHeight = 150;

/**
 * Places a window and lets the visitor drag it. react-rnd is only the container: its own dragging
 * cannot limit a window by visible area or leave it in place under an outline.
 */
export default function DraggableWindow({
  children,
  width,
  height,
  zIndex,
  position,
  onFocus,
  onMove,
  startPlace,
}: Readonly<DraggableWindowProps>) {
  const { definition } = useThemeDefinition();
  const { ghost } = definition.window;
  const container = useRef<Rnd>(null);
  const size = { width: Math.max(width, minWidth), height: Math.max(height, minHeight) };
  const [startPosition] = useState(() =>
    getStartPosition(startPlace, size.width, {
      width: window.innerWidth,
      height: window.innerHeight,
    }),
  );
  const restingPosition = position ?? startPosition;
  const { dragPosition, onPointerDown } = useWindowDrag({
    position: restingPosition,
    onDragEnd: onMove,
  });

  const keepWithinLimits = useEffectEvent(() => {
    const element = container.current?.getSelfElement();
    if (!element) return;

    const allowed = clampToLayer(restingPosition, element);
    if (allowed.x !== position?.x || allowed.y !== position.y) onMove(allowed);
  });

  useLayoutEffect(() => {
    const onResize = () => keepWithinLimits();

    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // Another theme can have a larger taskbar, so less space for windows.
  }, [definition]);

  const isGhost = dragPosition !== null && ghost.kind === "translucent";

  return (
    <>
      <Rnd
        ref={container}
        data-cy="draggable-window"
        data-dragging={dragPosition ? "" : undefined}
        size={size}
        position={isGhost ? dragPosition : restingPosition}
        style={{ zIndex }}
        className={`${styles.window} ${isGhost ? ghost.className : ""}`}
        onPointerDown={(event: React.PointerEvent<HTMLElement>) => {
          onFocus();
          onPointerDown(event);
        }}
        disableDragging
        enableResizing={false}
      >
        {children}
      </Rnd>

      {dragPosition && ghost.kind === "outline" && (
        <div
          data-cy="window-ghost"
          aria-hidden="true"
          className={`${styles.outline} ${ghost.className}`}
          style={{ ...size, transform: `translate(${dragPosition.x}px, ${dragPosition.y}px)` }}
        />
      )}
    </>
  );
}
