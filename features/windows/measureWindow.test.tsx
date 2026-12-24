import { afterEach, describe, expect, test } from "vitest";
import { cleanup, render } from "vitest-browser-react";
import { measureWindow } from "@/features/windows/windowPlacement";

type ButtonProps = { left: number };

const Button = ({ left }: ButtonProps) => (
  <button type="button" style={{ position: "absolute", left, top: 5, width: 20, height: 20 }} />
);

/** A window of 300 px with a title bar of 280 px that starts 10 px from its left side. */
async function measure(buttons: number[]) {
  await render(
    <div data-testid="frame" style={{ position: "absolute", left: 50, width: 300, height: 200 }}>
      <div
        className="window-title-bar"
        style={{ position: "absolute", left: 10, top: 0, width: 280, height: 30 }}
      >
        {buttons.map((left) => (
          <Button key={left} left={left} />
        ))}
      </div>
    </div>,
  );
  const { grabLeft, grabRight } = measureWindow(document.querySelector('[data-testid="frame"]')!);
  return { grabLeft, grabRight };
}

afterEach(() => {
  cleanup();
});

describe("grab area of a title bar", () => {
  test("is the whole title bar without buttons", async () => {
    expect(await measure([])).toEqual({ grabLeft: 10, grabRight: 290 });
  });

  test("ends at the first button on the right", async () => {
    expect(await measure([230, 255])).toEqual({ grabLeft: 10, grabRight: 240 });
  });

  test("lies between a button on the left and one on the right", async () => {
    expect(await measure([255, 5])).toEqual({ grabLeft: 35, grabRight: 265 });
  });
});
