import { messages } from "@/content/en";

/** The files of the program. The sizes are for the progress: a server does not always tell them. */
const programSrc = "/pinball/pinball.js";
const codeFile = { src: "/pinball/pinball.wasm", size: 1_514_543 };
const dataFile = { src: "/pinball/pinball.data", size: 1_802_004 };

/** Of 128. The loudest sound of the game is then about as loud as an error message. */
export const volume = 16;

/** What `tools/pinball/web.patch` makes of the original program. */
type PinballProgram = {
  specialHTMLTargets: Record<string, HTMLElement>;
  _web_new_game: (seed: number) => void;
  _web_pause: (paused: 0 | 1) => void;
  _web_sound: (on: 0 | 1, volume: number) => void;
  _web_points: () => number;
  /** For tests: plays on without drawing. */
  _web_skip: (milliseconds: number) => void;
};

type CreateProgram = (options: object) => Promise<PinballProgram>;

/** The table of this visit. There is one, and it stays when its window is closed. */
export type PinballTable = {
  program: PinballProgram;
  canvas: HTMLCanvasElement;
  soundIsOn: boolean;
  onRoundEnd: ((points: number, cheated: boolean) => void) | null;
};

let table: PinballTable | null = null;

const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

async function download(src: string, signal: AbortSignal, onBytes: (count: number) => void) {
  const response = await fetch(src, { signal });
  if (!response.ok || !response.body) throw new Error(`No file at ${src}`);

  const parts: Uint8Array<ArrayBuffer>[] = [];
  const reader = response.body.getReader();
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    parts.push(next.value);
    onBytes(next.value.length);
  }

  return new Blob(parts).arrayBuffer();
}

function createCanvas() {
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.dataset.gameField = "";
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", messages.apps.pinball.fieldLabel);

  return canvas;
}

async function startProgram(create: CreateProgram, code: ArrayBuffer, data: ArrayBuffer) {
  const canvas = createCanvas();

  return new Promise<PinballTable>((resolve, reject) => {
    const started: Omit<PinballTable, "program"> = { canvas, soundIsOn: true, onRoundEnd: null };
    let program: PinballProgram | undefined;

    create({
      canvas,
      // Draws without the video card: a browser takes that away when many pages use it.
      arguments: ["-sw"],
      preRun: [
        (loaded: PinballProgram) => {
          loaded.specialHTMLTargets["#canvas"] = canvas;
          program = loaded;
        },
      ],
      wasmBinary: code,
      getPreloadedPackage: () => data,
      seed: randomSeed(),
      print: () => {},
      printErr: () => {},
      onAbort: reject,
      onReady: () => {
        const ready: PinballTable = Object.assign(started, { program: program! });
        ready.program._web_pause(1);
        ready.program._web_sound(1, volume);
        resolve(ready);
      },
      onRoundEnd: (points: number, cheated: boolean) => started.onRoundEnd?.(points, cheated),
    }).catch(reject);
  });
}

/** Downloads and starts the program, once per visit. `onProgress` gets a share from 0 to 1. */
export async function loadTable(signal: AbortSignal, onProgress: (share: number) => void) {
  if (table) return table;

  let loaded = 0;
  const count = (bytes: number) => {
    loaded += bytes;
    onProgress(Math.min(1, loaded / (codeFile.size + dataFile.size)));
  };

  // A full address: the program is no part of the site that is built.
  const address = new URL(programSrc, window.location.href).href;
  const [{ default: create }, code, data] = await Promise.all([
    import(/* turbopackIgnore: true */ /* @vite-ignore */ address) as Promise<{
      default: CreateProgram;
    }>,
    download(codeFile.src, signal, count),
    download(dataFile.src, signal, count),
  ]);
  signal.throwIfAborted();

  const started = await startProgram(create, code, data);
  table ??= started;
  return table;
}

export function startRound({ program }: PinballTable) {
  program._web_new_game(randomSeed());
}

export function switchSound(changed: PinballTable, on: boolean) {
  changed.soundIsOn = on;
  changed.program._web_sound(on ? 1 : 0, volume);
}
