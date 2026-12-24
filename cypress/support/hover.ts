type MouseEventType = "mouseMoved" | "mousePressed" | "mouseReleased";

/**
 * Sends the real mouse to the middle of an element. Cypress only sends events, and those do not
 * give an element its `:hover` or `:active` look. The debugging protocol of the browser does.
 */
function sendMouse(type: MouseEventType, $element: JQuery<HTMLElement>) {
  const win = $element[0].ownerDocument.defaultView!;
  const { left, top, width, height } = $element[0].getBoundingClientRect();
  // The protocol counts from the outer page; the site runs in a scaled frame inside it.
  const frame = window.parent.document.querySelector("iframe.aut-iframe")!.getBoundingClientRect();
  const scale = frame.width / win.innerWidth;

  return cy.wrap(
    Cypress.automation("remote:debugger:protocol", {
      command: "Input.dispatchMouseEvent",
      params: {
        type,
        x: frame.left + (left + width / 2) * scale,
        y: frame.top + (top + height / 2) * scale,
        ...(type === "mouseMoved" ? {} : { button: "left", clickCount: 1 }),
      },
    }),
    { log: false },
  );
}

/** Points at an element. */
export const hover = ($element: JQuery<HTMLElement>) => sendMouse("mouseMoved", $element);

/** Holds the mouse button down on the element that `hover` pointed at. */
export const pressDown = ($element: JQuery<HTMLElement>) => sendMouse("mousePressed", $element);

/** Lets the mouse button go over another element, so the first one is not chosen. */
export const releaseOver = ($element: JQuery<HTMLElement>) =>
  hover($element).then(() => sendMouse("mouseReleased", $element));
