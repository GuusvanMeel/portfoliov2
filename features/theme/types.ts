/** What the visitor sees while dragging a window. */
export type WindowGhost = {
  /** translucent: the window itself moves. outline: an empty box moves, the window follows on release. */
  kind: "translucent" | "outline";
  className: string;
};

/** Everything that differs between themes. Values are Tailwind classes or asset paths. */
export type ThemeDefinition = {
  window: {
    frame: string;
    titleBar: string;
    titleBarInactive: string;
    content: string;
    ghost: WindowGhost;
  };
  controls: {
    button: string;
    windowButton: string;
    closeButton: string;
  };
  project: {
    image: string;
    tag: string;
    link: string;
    description: string;
    duration: string;
  };
  taskbar: {
    bar: string;
    startButton: string;
    windowButton: string;
    windowButtonActive: string;
    tray: string;
  };
  desktop: {
    background: string;
  };
  assets: {
    taskbarLogo: string;
    loginIcon: string;
  };
};
