export type Box = { left: number; top: number; right: number; bottom: number };

export type MenuPlace = { left: number; top: number; maxHeight: number };

/**
 * Where a menu opens: right below its button, or right above it when only that side has enough room.
 * When no side has, it takes the side with the most room and has to scroll. It never leaves the area
 * and never covers its button.
 */
export function placeMenu(
  button: Box,
  menu: { width: number; height: number },
  area: Box,
): MenuPlace {
  // A window can be partly off the screen, and its buttons with it.
  const withinArea = (y: number) => Math.max(area.top, Math.min(y, area.bottom));
  const buttonTop = withinArea(button.top);
  const buttonBottom = withinArea(button.bottom);

  const above = buttonTop - area.top;
  const below = area.bottom - buttonBottom;
  const opensBelow = menu.height <= below || (menu.height > above && below >= above);
  const maxHeight = opensBelow ? below : above;

  return {
    left: Math.max(area.left, Math.min(button.left, area.right - menu.width)),
    top: opensBelow ? buttonBottom : buttonTop - Math.min(menu.height, maxHeight),
    maxHeight,
  };
}
