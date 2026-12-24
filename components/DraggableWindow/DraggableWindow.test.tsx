import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import DraggableWindow from "@/components/DraggableWindow/DraggableWindow";
import WindowFrame from "@/components/WindowFrame/WindowFrame";
import { ThemeProvider } from "@/features/theme/ThemeProvider";
import type { ThemeName } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";
import type { Position } from "@/features/windows/types";
import type { StartPlace } from "@/features/windows/windowPlacement";

// The window is 300 x 200 in a layer of 800 x 600, so it may be 150 px off screen sideways.
const start: Position = { x: 100, y: 100 };
const onMove = vi.fn<(position: Position) => void>();
const onFocus = vi.fn();
const contentRendered = vi.fn();
const onMinimize = vi.fn();
const onClose = vi.fn();

function Content() {
  contentRendered();
  return <p data-testid="content">Content</p>;
}

const contentOf = (height: number) => <div data-testid="block" style={{ height }} />;

const startPlace: StartPlace = { from: "left", share: 0.25 };

function Harness({
  initial,
  width = 300,
  height = 200,
  place = startPlace,
  children = <Content />,
}: {
  initial?: Position;
  width?: number;
  height?: number | "auto";
  place?: StartPlace;
  children?: ReactNode;
}) {
  const [position, setPosition] = useState(initial);

  return (
    <DraggableWindow
      width={width}
      height={height}
      zIndex={5}
      position={position}
      startPlace={place}
      onFocus={onFocus}
      onMove={(moved) => {
        onMove(moved);
        setPosition(moved);
      }}
    >
      <WindowFrame title="Test window" onClose={onClose} onMinimize={onMinimize}>
        {children}
      </WindowFrame>
    </DraggableWindow>
  );
}

async function show({
  theme = "WinXP",
  initial = start,
  ...options
}: {
  theme?: ThemeName;
  initial?: Position | null;
  height?: number | "auto";
  children?: ReactNode;
} = {}) {
  const screen = await render(
    <ThemeProvider initialTheme={theme} hasThemeCookie>
      <div
        data-testid="layer"
        style={{
          ...themes[theme].metrics,
          ...{ position: "fixed", top: 0, left: 0, width: 800, height: 600 },
        }}
      >
        <Harness initial={initial ?? undefined} {...options} />
      </div>
    </ThemeProvider>,
  );

  onMove.mockClear();
  onFocus.mockClear();
  contentRendered.mockClear();
  return screen;
}

const find = (selector: string) => document.querySelector<HTMLElement>(selector);
const windowElement = () => find('[data-cy="draggable-window"]')!;
const ghost = () => find('[data-cy="window-ghost"]');
const title = () => find(".window-title-bar span")!;
const isDragging = () => windowElement().hasAttribute("data-dragging");

function positionOf(element: HTMLElement) {
  const { x, y } = element.getBoundingClientRect();
  return { x: Math.round(x), y: Math.round(y) };
}

const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 20));

async function pointer(
  type: string,
  target: EventTarget,
  x: number,
  y: number,
  options: PointerEventInit = {},
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      pointerId: 1,
      isPrimary: true,
      button: 0,
      buttons: 1,
      clientX: x,
      clientY: y,
      ...options,
    }),
  );
  await nextFrame();
}

const press = (target: EventTarget = title(), options?: PointerEventInit) =>
  pointer("pointerdown", target, 150, 115, options);
/** Moves the pointer to a distance from where it was pressed. */
const moveBy = (x: number, y: number, options?: PointerEventInit) =>
  pointer("pointermove", window, 150 + x, 115 + y, options);
const release = () => pointer("pointerup", window, 0, 0, { buttons: 0 });

async function resizeLayer(width: number) {
  find('[data-testid="layer"]')!.style.width = `${width}px`;
  window.dispatchEvent(new Event("resize"));
  await nextFrame();
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("position", () => {
  test("reports its starting position when it has none", async () => {
    await render(
      <ThemeProvider initialTheme="WinXP" hasThemeCookie>
        <div style={{ position: "fixed", inset: 0 }}>
          <Harness />
        </div>
      </ThemeProvider>,
    );

    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove).toHaveBeenCalledWith({ x: Math.round(window.innerWidth / 4), y: 12 });
  });

  test("starts at its distance from the right with the width it is drawn with", async () => {
    await render(
      <ThemeProvider initialTheme="WinXP" hasThemeCookie>
        <div style={{ position: "fixed", inset: 0 }}>
          <Harness width={50} place={{ from: "right", distance: 20 }} />
        </div>
      </ThemeProvider>,
    );

    const { right, width } = windowElement().getBoundingClientRect();
    expect(width).toBe(280);
    expect(right).toBe(window.innerWidth - 20);
  });

  test("uses a stored position", async () => {
    await show({ initial: { x: 220, y: 60 } });

    expect(positionOf(windowElement())).toEqual({ x: 220, y: 60 });
  });

  test("moves a stored position that is no longer allowed to the nearest allowed one", async () => {
    await show({ initial: { x: 5000, y: 60 } });

    expect(positionOf(windowElement())).toEqual({ x: 650, y: 60 });
  });

  test("comes back within the limits when the browser gets smaller", async () => {
    await show({ initial: { x: 600, y: 60 } });

    await resizeLayer(790);
    expect(onMove).not.toHaveBeenCalled();

    await resizeLayer(500);
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ x: 350, y: 60 });
    expect(positionOf(windowElement())).toEqual({ x: 350, y: 60 });
  });
});

describe("limits while dragging", () => {
  test("stops at a limit and follows again once the pointer is back", async () => {
    await show();
    await press();

    await moveBy(-900, 0);
    expect(positionOf(windowElement())).toEqual({ x: -150, y: 100 });

    // Still past the limit: 100 - 300 is left of -150.
    await moveBy(-300, 0);
    expect(positionOf(windowElement())).toEqual({ x: -150, y: 100 });

    await moveBy(-200, 0);
    expect(positionOf(windowElement())).toEqual({ x: -100, y: 100 });

    await release();
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ x: -100, y: 100 });
  });

  test("limits the ghost and the stored position when the browser gets smaller", async () => {
    await show({ theme: "Win98" });
    await press();
    await moveBy(900, 0);
    expect(positionOf(ghost()!)).toEqual({ x: 650, y: 100 });

    await resizeLayer(500);
    expect(positionOf(ghost()!)).toEqual({ x: 350, y: 100 });

    // The layer also shrinks without a resize event reaching the drag.
    find('[data-testid="layer"]')!.style.width = "400px";
    await release();
    expect(onMove).toHaveBeenLastCalledWith({ x: 250, y: 100 });
  });
});

describe("grabbing", () => {
  test("drags from the title bar and brings the window to the front", async () => {
    await show();
    await press(find(".window-title-bar")!);
    expect(onFocus).toHaveBeenCalledOnce();

    await moveBy(40, 30);
    await release();
    expect(positionOf(windowElement())).toEqual({ x: 140, y: 130 });
  });

  test.each([
    ["the minimize button", '[data-cy="window-minimize"]'],
    ["the close button", '[data-cy="window-close"]'],
    ["the content", '[data-testid="content"]'],
  ])("does not drag from %s", async (_name, selector) => {
    await show();
    await press(find(selector)!);
    await moveBy(40, 30);

    expect(isDragging()).toBe(false);
    expect(positionOf(windowElement())).toEqual(start);
  });

  test("keeps both buttons working with a real click and the keyboard", async () => {
    const screen = await show();
    const minimize = screen.getByRole("button", { name: "Minimize" });
    const close = screen.getByRole("button", { name: "Close" });

    await minimize.click();
    expect(onMinimize).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Enter}");
    expect(onMinimize).toHaveBeenCalledTimes(2);

    await userEvent.tab();
    await expect.element(close).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(onClose).toHaveBeenCalledTimes(1);
    await close.click();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test("ignores the right mouse button and a second pointer", async () => {
    await show();
    await press(title(), { button: 2, buttons: 2 });
    await moveBy(40, 30);
    expect(isDragging()).toBe(false);

    await press(title(), { pointerId: 2, isPrimary: false });
    await moveBy(40, 30, { pointerId: 2 });
    expect(isDragging()).toBe(false);

    await press();
    await moveBy(10, 10);
    await moveBy(300, 300, { pointerId: 2 });
    expect(positionOf(windowElement())).toEqual({ x: 110, y: 110 });
  });

  test("follows a real touch", async () => {
    await show();
    const session = cdp() as unknown as {
      send: (method: string, params: object) => Promise<unknown>;
    };
    // The browser counts from the outer page, the test runs in a scaled frame inside it.
    const frame = window.frameElement!.getBoundingClientRect();
    const scale = frame.width / window.innerWidth;
    const touch = async (type: string, x?: number, y?: number) => {
      const touchPoints =
        x === undefined || y === undefined
          ? []
          : [{ x: frame.x + x * scale, y: frame.y + y * scale }];
      await session.send("Input.dispatchTouchEvent", { type, touchPoints });
      await nextFrame();
    };

    await touch("touchStart", 150, 115);
    await touch("touchMove", 180, 135);
    await touch("touchMove", 210, 155);
    expect(isDragging()).toBe(true);

    await touch("touchEnd");
    expect(isDragging()).toBe(false);
    const { x, y } = positionOf(windowElement());
    expect(Math.abs(x - 160)).toBeLessThanOrEqual(2);
    expect(Math.abs(y - 140)).toBeLessThanOrEqual(2);
  });
});

describe("the end of a drag", () => {
  test.each([
    ["pointercancel", () => pointer("pointercancel", window, 0, 0)],
    ["the browser losing focus", async () => void window.dispatchEvent(new Event("blur"))],
    ["a move without a pressed button", () => moveBy(500, 0, { buttons: 0 })],
  ])("ends with %s and ignores later movement", async (_name, interrupt) => {
    await show();
    await press();
    await moveBy(40, 30);
    await interrupt();
    await nextFrame();

    expect(isDragging()).toBe(false);
    expect(onMove).toHaveBeenCalledExactlyOnceWith({ x: 140, y: 130 });

    await moveBy(300, 200);
    expect(positionOf(windowElement())).toEqual({ x: 140, y: 130 });
  });

  test("stops listening when the window is closed during a drag", async () => {
    const screen = await show();
    await press();
    await moveBy(40, 30);
    await screen.unmount();

    await moveBy(80, 80);
    await release();
    expect(onMove).not.toHaveBeenCalled();
  });
});

describe("a window as high as its content", () => {
  /** The height of everything but the content, measured in a window with a known content. */
  const block = () => find('[data-testid="block"]')!;
  const around = () => windowElement().offsetHeight - block().offsetHeight;

  test("is as high as its content, also when that is low", async () => {
    await show({ height: "auto", children: contentOf(60) });

    const { bottom } = windowElement().getBoundingClientRect();
    expect(block().offsetHeight).toBe(60);
    expect(windowElement().offsetHeight).toBeLessThan(150);
    expect(block().getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom);
    expect(bottom - block().getBoundingClientRect().bottom).toBeLessThan(20);
  });

  test("follows content that changes", async () => {
    await show({ height: "auto", children: contentOf(60) });
    const extra = around();

    block().style.height = "240px";
    await nextFrame();
    expect(windowElement().offsetHeight).toBe(240 + extra);
  });

  test("has an outline of its real size while it is dragged", async () => {
    await show({ theme: "Win98", height: "auto", children: contentOf(60) });
    await press();
    await moveBy(200, 150);

    expect(ghost()!.offsetWidth).toBe(windowElement().offsetWidth);
    expect(ghost()!.offsetHeight).toBe(windowElement().offsetHeight);
  });

  test("keeps the limits at the edges", async () => {
    await show({ height: "auto", children: contentOf(60) });
    await press();
    await moveBy(-600, 900);
    await release();

    const { x, y } = positionOf(windowElement());
    expect(x).toBe(-150);
    expect(y).toBe(600 - windowElement().offsetHeight);
  });
});

describe("ghost", () => {
  test("shows nothing for a press without movement", async () => {
    await show({ theme: "Win98" });
    await press();
    await moveBy(0, 0);
    expect(ghost()).toBeNull();
    expect(isDragging()).toBe(false);

    await release();
    expect(onMove).not.toHaveBeenCalled();
  });

  test.each(["Win98", "classicMac"] as const)(
    "%s moves an outline and leaves the window in place until release",
    async (theme) => {
      await show({ theme });
      await press();
      await moveBy(200, 150);

      expect(positionOf(ghost()!)).toEqual({ x: 300, y: 250 });
      expect(ghost()!.offsetWidth).toBe(windowElement().offsetWidth);
      expect(ghost()!.offsetHeight).toBe(windowElement().offsetHeight);
      expect(positionOf(windowElement())).toEqual(start);

      await release();
      expect(ghost()).toBeNull();
      expect(positionOf(windowElement())).toEqual({ x: 300, y: 250 });
    },
  );

  test("WinXP moves the window itself with the ghost style", async () => {
    await show();
    await press();
    await moveBy(200, 150);

    expect(ghost()).toBeNull();
    expect(windowElement().className).toContain("opacity-");
    expect(positionOf(windowElement())).toEqual({ x: 300, y: 250 });

    await release();
    expect(windowElement().className).not.toContain("opacity-");
  });

  test.each(["Win98", "WinXP"] as const)(
    "%s does not render the window content again during a drag",
    async (theme) => {
      await show({ theme });
      await press();
      await moveBy(20, 20);
      await moveBy(40, 40);
      await moveBy(60, 60);

      expect(contentRendered).not.toHaveBeenCalled();
    },
  );
});
