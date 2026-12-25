import type { CSSProperties } from "react";
import { afterEach, expect, test } from "vitest";
import { cleanup, render } from "vitest-browser-react";
import { useRowScroll } from "@/hooks/useRowScroll";

type RowProps = Readonly<{
  width: number;
  items?: number;
  chosen?: number;
  listStyle?: CSSProperties;
}>;

/** Items of 100 px, in a bar that loses 40 px to the arrows. */
function Row({ width, items = 5, chosen = 0, listStyle }: RowProps) {
  const { barRef, rowRef, overflows, canGoBack, canGoForward, go } = useRowScroll(chosen);

  return (
    <div data-part="around" style={{ width, height: 40, overflow: "auto" }}>
      <div style={{ height: 200 }} />
      <div
        ref={barRef}
        data-part="bar"
        data-state={[overflows, canGoBack, canGoForward].join()}
        style={{ display: "flex" }}
      >
        <div ref={rowRef} data-part="row" style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          <div style={{ display: "flex", width: "max-content", ...listStyle }}>
            {Array.from({ length: items }, (_, index) => (
              <span key={index} style={{ width: 100, height: 20 }} />
            ))}
          </div>
        </div>
        {overflows && <div style={{ width: 40 }} />}
      </div>
      <button type="button" onClick={() => go("back")}>
        back
      </button>
      <button type="button" onClick={() => go("forward")}>
        forward
      </button>
    </div>
  );
}

const part = (name: string) => document.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
const state = () => part("bar").dataset.state;
const press = (name: string) =>
  [...document.querySelectorAll("button")].find(({ textContent }) => textContent === name)!.click();

afterEach(() => cleanup());

test("does not scroll when everything fits, up to the last pixel", async () => {
  await render(<Row width={500} />);

  expect(state()).toBe("false,false,false");
});

test("counts the full width, so the arrows do not decide about themselves", async () => {
  const { rerender } = await render(<Row width={499} />);
  await expect.poll(state).toBe("true,false,true");

  // Fits again, although it would not fit next to the arrows.
  await rerender(<Row width={520} />);
  await expect.poll(state).toBe("false,false,false");
});

test("goes to the next item that is not completely in view", async () => {
  await render(<Row width={290} />); // 250 px for the items
  await expect.poll(state).toBe("true,false,true");

  press("forward");
  expect(part("row").scrollLeft).toBe(50);
  await expect.poll(state).toBe("true,true,true");

  press("forward");
  press("forward");
  expect(part("row").scrollLeft).toBe(250);
  await expect.poll(state).toBe("true,true,false");
  press("forward");
  expect(part("row").scrollLeft).toBe(250);

  press("back");
  expect(part("row").scrollLeft).toBe(200);
  press("back");
  press("back");
  expect(part("row").scrollLeft).toBe(0);
  await expect.poll(state).toBe("true,false,true");
});

test("brings the chosen item into view, and scrolls nothing around the row", async () => {
  const { rerender } = await render(<Row width={290} chosen={4} />);
  await expect.poll(() => part("row").scrollLeft).toBe(250);

  await rerender(<Row width={290} chosen={0} />);
  expect(part("row").scrollLeft).toBe(0);
  expect(part("around").scrollTop).toBe(0);
});

test("follows a change of size and of the items", async () => {
  const { rerender } = await render(<Row width={600} chosen={4} />);
  expect(state()).toBe("false,false,false");

  part("around").style.width = "290px";
  await expect.poll(state).toBe("true,true,false");
  expect(part("row").scrollLeft).toBe(250);

  await rerender(<Row width={290} items={2} />);
  await expect.poll(state).toBe("false,false,false");
});

test("leaves no empty space to scroll to at the ends", async () => {
  await render(<Row width={290} listStyle={{ padding: "0 5px" }} />);

  for (let times = 0; times < 3; times++) press("forward");
  await expect.poll(state).toBe("true,true,false");
  for (let times = 0; times < 3; times++) press("back");
  await expect.poll(state).toBe("true,false,true");
});

/** A font that loads just before the browser reports an earlier scroll of the row. */
function widenBeforeScrollEvent() {
  for (const item of part("row").querySelectorAll("span")) item.style.width = "150px";
  part("row").dispatchEvent(new Event("scroll"));
}

test("keeps the chosen item in view when the items grow just before a scroll event", async () => {
  await render(<Row width={290} chosen={4} />);
  await expect.poll(() => part("row").scrollLeft).toBe(250);

  widenBeforeScrollEvent();

  await expect.poll(() => part("row").scrollLeft).toBe(500);
});

test("stays where the visitor scrolled to when the items grow just before a scroll event", async () => {
  await render(<Row width={290} chosen={4} />);
  await expect.poll(() => part("row").scrollLeft).toBe(250);
  part("row").scrollLeft = 0;
  await expect.poll(state).toBe("true,false,true");

  widenBeforeScrollEvent();

  // Two frames: one for the new sizes, one for what the row does with them.
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  expect(part("row").scrollLeft).toBe(0);
});
