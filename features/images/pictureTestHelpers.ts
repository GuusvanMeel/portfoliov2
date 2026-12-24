// Real pictures and pixels for component tests. Every edge of the still pictures has its own colour;
// the GIF has four frames of one colour each: red, green, blue, yellow.

import { page } from "vitest/browser";

const fixture = (name: string) =>
  new URL(`/cypress/fixtures/pictures/${name}`, globalThis.location.href).href;

export const testPictures = {
  wide: fixture("wide.png"), // 1600 × 900
  tall: fixture("tall.png"), // 600 × 1200
  small: fixture("small.png"), // 96 × 64
  gif: fixture("frames.gif"), // 320 × 180
  broken: fixture("missing.png"),
  brokenGif: fixture("missing.gif"),
};

export const isTestPicture = (url: string) => url.startsWith(globalThis.location.origin);

export type Colour = [red: number, green: number, blue: number];

export function readPixels(source: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(source, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);

  return (x: number, y: number): Colour => {
    const start = (Math.floor(y) * width + Math.floor(x)) * 4;
    return [data[start], data[start + 1], data[start + 2]];
  };
}

/** What is really on the screen in the box of an element. */
export async function screenPixels(element: Element) {
  const base64 = await page.screenshot({ element, save: false });
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();

  return {
    width: image.naturalWidth,
    height: image.naturalHeight,
    at: readPixels(image, image.naturalWidth, image.naturalHeight),
  };
}

/** Colours of the edges of the still pictures. */
export const edges = {
  top: [255, 0, 0],
  right: [255, 0, 255],
  bottom: [0, 255, 0],
  left: [255, 255, 0],
} satisfies Record<string, Colour>;
