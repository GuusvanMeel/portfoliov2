// Contrast between a text and what is painted behind it, calculated from the page only.

type Rgb = [number, number, number];

/** WCAG AA for normal text. */
export const minContrast = 4.5;

const colourPattern = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)(?: ([\d.]+)%)?/g;

/** The colours in a CSS value that cover what is behind them, with their place in a gradient. */
const solidColours = (css: string) =>
  [...css.matchAll(colourPattern)]
    .filter((match) => match[4] === undefined || Number(match[4]) === 1)
    .map((match) => ({
      colour: match.slice(1, 4).map(Number) as Rgb,
      place: match[5] === undefined ? undefined : Number(match[5]) / 100,
    }));

function luminance(colour: Rgb) {
  const [r, g, b] = colour.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: Rgb, two: Rgb) {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** The part of an element's height that the letters of a text take, from 0 to 1. */
function lettersWithin(text: Element, element: Element) {
  const range = document.createRange();
  range.selectNodeContents(text);
  const letters = range.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  const middle = (letters.top + letters.bottom) / 2;
  const half = parseFloat(getComputedStyle(text).fontSize) / 2;

  return [middle - half, middle + half].map((y) => (y - box.top) / box.height);
}

/** The colours of a gradient from top to bottom that are behind the letters. */
function verticalColours(gradient: string, from: number, to: number): Rgb[] {
  const steps = solidColours(gradient);
  const stops = steps.map(({ colour, place }, index) => ({
    colour,
    place: place ?? index / (steps.length - 1),
  }));

  const colourAt = (place: number): Rgb => {
    const after = stops.find((stop) => stop.place >= place) ?? stops[stops.length - 1];
    const before = [...stops].reverse().find((stop) => stop.place <= place) ?? stops[0];
    const share = after === before ? 0 : (place - before.place) / (after.place - before.place || 1);
    return before.colour.map((v, i) => Math.round(v + (after.colour[i] - v) * share)) as Rgb;
  };

  const between = stops.filter(({ place }) => place > from && place < to);
  return [colourAt(from), ...between.map(({ colour }) => colour), colourAt(to)];
}

/** The colour of a see-through layer with another colour behind it. */
const throughLayer = (layer: Rgb, opacity: number, behind: Rgb) =>
  behind.map((value, i) => Math.round(value * (1 - opacity) + layer[i] * opacity)) as Rgb;

/**
 * Every colour behind the letters: of the first element around them that paints something. A
 * see-through background colour is mixed with what is behind it.
 */
function coloursBehind(text: Element, element: Element | null = text): Rgb[] {
  if (!element) return [];
  const { backgroundImage, backgroundColor } = getComputedStyle(element);

  // Without a direction a gradient runs from top to bottom.
  if (backgroundImage.startsWith("linear-gradient(rgb")) {
    const [from, to] = lettersWithin(text, element);
    return verticalColours(backgroundImage, from, to);
  }

  const gradient = solidColours(backgroundImage);
  const colours = gradient.length > 0 ? gradient : solidColours(backgroundColor);
  if (colours.length > 0) return colours.map(({ colour }) => colour);

  const behind = coloursBehind(text, element.parentElement);
  const [layer] = [...backgroundColor.matchAll(colourPattern)];
  return layer
    ? behind.map((colour) =>
        throughLayer(layer.slice(1, 4).map(Number) as Rgb, Number(layer[4]), colour),
      )
    : behind;
}

const textColour = (element: Element) => solidColours(getComputedStyle(element).color)[0].colour;

const colourList = (css: string) => solidColours(css).map(({ colour }) => colour);

/** Every colour of the first element from here outwards that paints something. */
function coloursAround(element: Element | null): Rgb[] {
  if (!element) return [];
  const { backgroundImage, backgroundColor } = getComputedStyle(element);
  const gradient = colourList(backgroundImage);
  const colours = gradient.length > 0 ? gradient : colourList(backgroundColor);
  return colours.length > 0 ? colours : coloursAround(element.parentElement);
}

/** The form of a button: its edges and letters, where an edge is only lighter or darker. */
function formOf(button: Element) {
  const { boxShadow, borderWidth, borderStyle, borderRadius, fontWeight } =
    getComputedStyle(button);
  const surface = luminance(coloursAround(button)[0]);
  const edges = boxShadow.replace(colourPattern, (...match) => {
    const colour = match.slice(1, 4).map(Number) as Rgb;
    return luminance(colour) > surface ? "light" : "dark";
  });
  return [edges, borderWidth, borderStyle, borderRadius, fontWeight].join("|");
}

/** WCAG AA for everything that is not text. */
const minPartContrast = 3;

/** Pixels of a picture of 96 x 96 that belong to its edge. */
const edgeWidth = 12;

/** Whether two buttons can be told apart without seeing colours: by form, or by light and dark. */
export function differsWithoutColour(one: Element, two: Element) {
  const [first, second] = [one, two].map(coloursAround);
  return (
    formOf(one) !== formOf(two) ||
    first.every((a) => second.every((b) => contrast(a, b) >= minPartContrast))
  );
}

/**
 * The colours at the edge of a picture, read from its pixels. For every row, from both sides: the
 * first solid colour, and the colour just inside it when that stands out against it. A row without
 * such a second colour only counts when no row has one: it is the top or the bottom of an outline.
 */
export function edgesOf(image: HTMLImageElement): Rgb[][] {
  const canvas = document.createElement("canvas");
  const { naturalWidth: width, naturalHeight: height } = image;
  Object.assign(canvas, { width, height });
  const context = canvas.getContext("2d")!;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);

  const rows = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => [
      ...data.slice((y * width + x) * 4, (y * width + x) * 4 + 4),
    ])
      .filter(([, , , alpha]) => alpha === 255)
      .map((pixel) => pixel.slice(0, 3) as Rgb),
  );

  const edges = rows
    .filter((row) => row.length > 0)
    .flatMap((row) => [row, [...row].reverse()])
    .map(([outer, ...others]) => {
      // Close to the edge, and the one that stands out most: between two colours the pixels are mixed.
      const [inner] = others
        .slice(0, edgeWidth)
        .sort((one, two) => contrast(two, outer) - contrast(one, outer));
      return inner && contrast(inner, outer) >= minPartContrast ? [outer, inner] : [outer];
    });
  const withInner = edges.filter((edge) => edge.length > 1);
  return withInner.length > 0 ? withInner : edges;
}

/** Rows that run along an edge have mixed pixels, so not every single row has to stand out. */
const minVisibleEdge = 0.95;

/** The colours behind a picture that too much of its edge does not stand out against. */
export function hiddenOn(edges: Rgb[][], picture: Element) {
  return coloursAround(picture.parentElement).filter((behind) => {
    const visible = edges.filter((edge) =>
      edge.some((colour) => contrast(colour, behind) >= minPartContrast),
    );
    return visible.length < edges.length * minVisibleEdge;
  });
}

/** Checks the text colour of an element against every colour of the background behind it. */
export function expectReadable(element: Element, name: string) {
  const text = textColour(element);
  const behind = coloursBehind(element);

  expect(behind, `${name} background`).not.to.have.length(0);
  for (const colour of behind) {
    expect(contrast(text, colour), `${name} on ${colour}`).to.be.at.least(minContrast);
  }
}

/** The same for many elements, with one check: Cypress takes long to log thousands of checks. */
export function expectAllReadable(elements: ArrayLike<Element>, name: string) {
  const faults = Array.from(elements).flatMap((element) => {
    const text = textColour(element);
    const behind = coloursBehind(element);
    const label = element.textContent?.trim() || element.tagName;
    if (behind.length === 0) return [`${label}: no background found`];

    return behind
      .filter((colour) => contrast(text, colour) < minContrast)
      .map((colour) => `${label}: ${contrast(text, colour).toFixed(2)} on ${colour}`);
  });

  expect(elements.length, `${name} amount`).to.be.greaterThan(0);
  expect(faults, `${name} below ${minContrast}`).to.deep.eq([]);
}
