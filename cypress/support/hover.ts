/**
 * Moves the real mouse to the middle of an element. Cypress only sends events, and those do not
 * give an element its `:hover` look. The debugging protocol of the browser does.
 */
export function hover($element: JQuery<HTMLElement>) {
  const win = $element[0].ownerDocument.defaultView!;
  const { left, top, width, height } = $element[0].getBoundingClientRect();
  // The protocol counts from the outer page; the site runs in a scaled frame inside it.
  const frame = window.parent.document.querySelector("iframe.aut-iframe")!.getBoundingClientRect();
  const scale = frame.width / win.innerWidth;

  return cy.wrap(
    Cypress.automation("remote:debugger:protocol", {
      command: "Input.dispatchMouseEvent",
      params: {
        type: "mouseMoved",
        x: frame.left + (left + width / 2) * scale,
        y: frame.top + (top + height / 2) * scale,
      },
    }),
    { log: false },
  );
}
