/** In milliseconds. A sound that would come later no longer belongs to its window. */
const longestDelay = 100;

const sounds = new Map<string, Promise<AudioBuffer | null>>();
let context: AudioContext | undefined;

async function fetchSound(src: string) {
  try {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`No sound at ${src}`);

    // Reading a file needs no permission to play; a real context asks for that.
    const reader = new OfflineAudioContext(1, 1, 44_100);
    return await reader.decodeAudioData(await response.arrayBuffer());
  } catch {
    sounds.delete(src); // so the next series tries again
    return null;
  }
}

/** Loads a sound once, so it can start at once later. */
export function loadSound(src: string) {
  const sound = sounds.get(src) ?? fetchSound(src);
  sounds.set(src, sound);

  return sound;
}

/** Plays a sound, also over others. Without sound the joke still works, so nothing is reported. */
export async function playSound(src: string) {
  const asked = performance.now();

  try {
    const sound = await loadSound(src);
    if (!sound) return;

    context ??= new AudioContext();
    if (context.state !== "running") await context.resume();
    if (performance.now() - asked > longestDelay) return;

    const source = context.createBufferSource();
    source.buffer = sound;
    source.connect(context.destination);
    source.start();
  } catch {
    // This browser does not play sounds.
  }
}
