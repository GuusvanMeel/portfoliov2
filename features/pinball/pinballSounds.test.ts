import { expect, test } from "vitest";
import { volume } from "@/features/pinball/pinballTable";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const decode = (content: ArrayBuffer) =>
  new OfflineAudioContext(1, 1, 44_100).decodeAudioData(content);
const read = async (src: string) => (await fetch(src)).arrayBuffer();

/** The loudest 0.1 second, as the average strength. */
function loudnessOf(sound: AudioBuffer) {
  const samples = sound.getChannelData(0);
  const part = 4_410;
  let loudest = 0;
  for (let start = 0; start < samples.length; start += part / 2) {
    const power = samples.subarray(start, start + part).reduce((sum, one) => sum + one * one, 0);
    loudest = Math.max(loudest, power / part);
  }
  return Math.sqrt(loudest);
}

/** All WAV files in the data of the program, which are one after another in one file. */
function soundsIn(data: ArrayBuffer) {
  const view = new DataView(data);
  const sounds: ArrayBuffer[] = [];
  for (let place = 0; place < data.byteLength - 12; place += 1) {
    if (view.getUint32(place) !== 0x52494646 || view.getUint32(place + 8) !== 0x57415645) continue;
    const size = view.getUint32(place + 4, true) + 8;
    sounds.push(data.slice(place, place + size));
    place += size - 1;
  }
  return sounds;
}

test("no sound of Pinball is louder than the loudest error message", async () => {
  const errorFiles = [...new Set(themeNames.map((name) => themes[name].sounds.error))];
  const errors = await Promise.all(errorFiles.map(async (src) => decode(await read(src))));
  const sounds = await Promise.all(soundsIn(await read("/pinball/pinball.data")).map(decode));

  expect(sounds.length).toBe(60);
  const loudest = Math.max(...sounds.map(loudnessOf)) * (volume / 128);
  expect(loudest).toBeLessThanOrEqual(Math.max(...errors.map(loudnessOf)));
  expect(loudest).toBeGreaterThan(0.03);
});
