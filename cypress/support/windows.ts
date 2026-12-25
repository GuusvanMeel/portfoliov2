import type { ThemeName } from "../../features/theme/themeNames";

// Finding, opening and dragging windows on the desktop.

/** What visitors read, not taken from the definitions. */
export const fullNames: Record<ThemeName, string> = {
  Win1: "Windows 1.0",
  Win31: "Windows 3.1",
  Win95: "Windows 95",
  Win98: "Windows 98",
  Win2000: "Windows 2000",
  WinXP: "Windows XP",
  WinVista: "Windows Vista",
  Win7: "Windows 7",
  Win8: "Windows 8",
  Win10: "Windows 10",
  Win11: "Windows 11",
  macSystem1: "Macintosh System 1",
  classicMac: "Mac OS 8",
  macOSX: "Mac OS X",
  macLeopard: "Mac OS X Leopard",
  macYosemite: "OS X Yosemite",
  macBigSur: "macOS Big Sur",
  ubuntu804: "Ubuntu 8.04",
  ubuntu2404: "Ubuntu 24.04",
  fedora: "Fedora 40",
  kubuntu: "Kubuntu 24.04",
  linuxMint: "Linux Mint 22",
  amiga: "Amiga Workbench 1.0",
  atariTos: "Atari TOS",
  geos: "GEOS 2.0",
  riscOs: "RISC OS 3",
  irix: "IRIX 5.3",
  nextStep: "NeXTSTEP 3.3",
  os2Warp: "OS/2 Warp 4",
  beOs: "BeOS R5",
  solarisCde: "Solaris 9",
  chromeOs: "ChromeOS 117",
};

/** The four buttons of the theme switcher, each with its styles from old to new and their years. */
export const kinds = {
  windows: {
    name: "Windows",
    styles: [
      ["Win1", 1985],
      ["Win31", 1992],
      ["Win95", 1995],
      ["Win98", 1998],
      ["Win2000", 2000],
      ["WinXP", 2001],
      ["WinVista", 2007],
      ["Win7", 2009],
      ["Win8", 2012],
      ["Win10", 2015],
      ["Win11", 2021],
    ],
  },
  macintosh: {
    name: "Mac",
    styles: [
      ["macSystem1", 1984],
      ["classicMac", 1997],
      ["macOSX", 2002],
      ["macLeopard", 2007],
      ["macYosemite", 2014],
      ["macBigSur", 2020],
    ],
  },
  linux: {
    name: "Linux",
    styles: [
      ["ubuntu804", 2008],
      ["ubuntu2404", 2024],
      ["fedora", 2024],
      ["kubuntu", 2024],
      ["linuxMint", 2024],
    ],
  },
  other: {
    name: "Various",
    styles: [
      ["amiga", 1985],
      ["atariTos", 1985],
      ["geos", 1988],
      ["riscOs", 1992],
      ["irix", 1994],
      ["nextStep", 1995],
      ["os2Warp", 1996],
      ["beOs", 2000],
      ["solarisCde", 2002],
      ["chromeOs", 2023],
    ],
  },
} as const satisfies Record<string, { name: string; styles: [ThemeName, number][] }>;

export type Kind = keyof typeof kinds;
export const kindNames = Object.keys(kinds) as Kind[];

export const kindOf = (theme: ThemeName) =>
  kindNames.find((kind) => kinds[kind].styles.some(([style]) => style === theme))!;

/** Space that every theme keeps free at the top and at the bottom of the screen for a bar. */
export const barSpace = 40;

/** Where a window opens, from the top of the screen. */
export const startTop = barSpace + 12;

export type Point = { x: number; y: number };

export const windowOfType = (type: string) =>
  cy.get(`[data-cy="window"][data-window-type="${type}"]`);

export const taskbarEntryFor = (windowId: string) =>
  cy.get(`[data-cy="taskbar-entry"][data-window-id="${windowId}"]`);

/** The z-index lives on the drag wrapper around the window frame. */
export const zIndexOf = ($window: JQuery<HTMLElement>) =>
  Number($window.closest('[style*="z-index"]').css("z-index"));

export const startButton = () => cy.get('[data-cy="start-button"]');

export const menuItem = (name: string) =>
  cy.get(`[data-cy="start-menu"] [data-cy="start-menu-item"][data-app="${name}"]`);

/** An icon on the desktop that is no project, such as "notepad" or "pinball". */
export const desktopIcon = (id: string) => cy.get(`[data-cy="desktop-icon"][data-icon-id="${id}"]`);

/** Opens an app, or brings it to the front, through the start menu. */
export const openApp = (app: string) => {
  startButton().click();
  menuItem(app).click();
};

export const kindButton = (kind: Kind) =>
  windowOfType("theme-switcher").find(`[data-cy="theme-kind"][data-kind="${kind}"]`);

export const themeMenu = () => cy.get('[data-cy="theme-menu"]');

/** Opens the menu of a kind of systems in the theme switcher. */
export const openKind = (kind: Kind) => {
  kindButton(kind).click();
  themeMenu().should("be.visible").and("have.attr", "aria-label", kinds[kind].name);
};

/** Chooses a style in the theme switcher, as a visitor does: its kind, and then the style. */
export const chooseTheme = (theme: ThemeName) => {
  openKind(kindOf(theme));
  themeMenu().find(`[data-theme-option="${theme}"]`).click();
  cy.get('[data-cy="desktop"]').should("have.attr", "data-theme", theme);
};

/** The container of a window: what react-rnd positions. */
export const containerOf = (type: string) =>
  windowOfType(type).closest('[data-cy="draggable-window"]');

export const rectOf = ($element: JQuery<HTMLElement>) => $element[0].getBoundingClientRect();

/**
 * Middle of a part of the title bar that is on screen and free of buttons: left of the first button,
 * or the widest part when that is narrow, as in styles with their buttons on the left.
 */
export function grabPoint($window: JQuery<HTMLElement>): Point {
  const bar = $window.find(".window-title-bar")[0].getBoundingClientRect();
  const buttons = [...$window.find(".window-title-bar button")]
    .map((button) => button.getBoundingClientRect())
    .sort((one, two) => one.left - two.left);
  const screenWidth = $window[0].ownerDocument.documentElement.clientWidth;

  const starts = [bar.left, ...buttons.map(({ right }) => right)];
  const ends = [...buttons.map(({ left }) => left), bar.right];
  const parts = starts.map((start, index) => {
    const left = Math.max(start, 0);
    const right = Math.min(ends[index], screenWidth);
    return { middle: (left + right) / 2, width: right - left };
  });
  const [widest] = [...parts].sort((one, two) => two.width - one.width);
  const { middle } = parts[0].width >= 24 ? parts[0] : widest;

  return { x: middle, y: bar.top + bar.height / 2 };
}

/**
 * Sends a pointer event. A press goes to whatever is on top at that point, like a real one, so a
 * covered title bar is noticed. Waits until the page is drawn again: otherwise the next check or
 * press could still see the page from before this event.
 */
function sendPointer(type: string, { x, y }: Point, buttons = 1) {
  cy.window({ log: false }).then((win) => {
    const target = type === "pointerdown" ? win.document.elementFromPoint(x, y) : win;
    expect(target, `target of ${type} at ${x}, ${y}`).not.to.equal(null);

    target!.dispatchEvent(
      new (win as unknown as typeof globalThis).PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        button: 0,
        buttons,
        clientX: x,
        clientY: y,
      }),
    );

    return new Cypress.Promise<void>((resolve) => {
      win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve()));
    });
  });
}

export const startDrag = (at: Point) => sendPointer("pointerdown", at);
export const moveDrag = (to: Point) => sendPointer("pointermove", to);
export const endDrag = (at: Point) => sendPointer("pointerup", at, 0);

/** Drags a window by its title bar over a distance and yields where the pointer ended. */
export function dragWindow(type: string, deltaX: number, deltaY: number, { release = true } = {}) {
  windowOfType(type).then(($window) => {
    const from = grabPoint($window);
    const to = { x: from.x + deltaX, y: from.y + deltaY };

    startDrag(from);
    moveDrag({ x: from.x + deltaX / 2, y: from.y + deltaY / 2 });
    moveDrag(to);
    if (release) endDrag(to);
  });
}

/**
 * Visible part of a window's area, calculated from the page only. The application's own limit
 * calculation is not used, so a mistake in it cannot hide here.
 */
export function visibleShare($container: JQuery<HTMLElement>) {
  const area = $container[0].ownerDocument
    .querySelector('[data-cy="window-layer"]')!
    .getBoundingClientRect();
  const rect = rectOf($container);
  const width = Math.min(rect.right, area.right) - Math.max(rect.left, area.left);
  const height = Math.min(rect.bottom, area.bottom) - Math.max(rect.top, area.top);

  return (Math.max(width, 0) * Math.max(height, 0)) / (rect.width * rect.height);
}
