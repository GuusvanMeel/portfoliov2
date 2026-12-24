import { useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import { useMenu } from "@/hooks/useMenu";

const onOpenChange = vi.fn<(open: boolean) => void>();

function Probe() {
  const [open, setOpen] = useState(false);
  const { areaRef, buttonRef, onBlur, toggle, closeAndReturn } = useMenu({
    open,
    onOpenChange: (next) => {
      onOpenChange(next);
      setOpen(next);
    },
  });

  return (
    <>
      <button type="button">before</button>
      <div ref={areaRef} onBlur={onBlur}>
        <button ref={buttonRef} type="button" onClick={toggle}>
          menu button
        </button>
        {open && (
          <div data-testid="menu">
            <button type="button">first</button>
            <button type="button" onClick={closeAndReturn}>
              last
            </button>
          </div>
        )}
      </div>
      <button type="button">after</button>
    </>
  );
}

const button = (name: string) =>
  [...document.querySelectorAll("button")].find((element) => element.textContent === name)!;
const isOpen = () => document.querySelector('[data-testid="menu"]') !== null;

/** Only the event, so nothing else of a real press can close the menu. */
async function press(element: Element) {
  element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 20));
}

async function showOpen() {
  const screen = await render(<Probe />);
  await screen.getByRole("button", { name: "menu button" }).click();
  expect(isOpen()).toBe(true);
  onOpenChange.mockClear();
  return screen;
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("useMenu", () => {
  test("opens and closes with its button, which keeps the focus", async () => {
    const screen = await showOpen();
    expect(document.activeElement).toBe(button("menu button"));

    await screen.getByRole("button", { name: "menu button" }).click();
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(button("menu button"));
  });

  test("closes as soon as something outside is pressed", async () => {
    await showOpen();
    await press(button("after"));
    expect(isOpen()).toBe(false);
  });

  test("stays open for a press on its button or in the menu", async () => {
    await showOpen();
    await press(button("menu button"));
    await press(button("first"));
    expect(isOpen()).toBe(true);
  });

  test("closes with Escape and gives the focus back to the button", async () => {
    await showOpen();
    button("first").focus();
    await userEvent.keyboard("{Escape}");

    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(button("menu button"));
  });

  test("closes after a choice and gives the focus back to the button", async () => {
    const screen = await showOpen();
    await screen.getByRole("button", { name: "last" }).click();

    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(button("menu button"));
  });

  test("closes when Tab leaves the menu, and the focus goes on", async () => {
    await showOpen();
    await userEvent.tab();
    expect(document.activeElement).toBe(button("first"));
    await userEvent.tab();
    expect(isOpen()).toBe(true);

    await userEvent.tab();
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(button("after"));
  });

  test("stays open when the focus goes back to its button, and closes one step further", async () => {
    await showOpen();
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button("menu button"));
    expect(isOpen()).toBe(true);

    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button("before"));
    expect(isOpen()).toBe(false);
  });

  test("stays open when the focus goes nowhere, as when switching to another program", async () => {
    await showOpen();
    button("menu button").blur();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(isOpen()).toBe(true);
  });

  test("does nothing while it is closed", async () => {
    await render(<Probe />);
    button("menu button").focus();
    await press(button("after"));
    await userEvent.keyboard("{Escape}");
    await userEvent.tab();

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button("after"));
  });
});
