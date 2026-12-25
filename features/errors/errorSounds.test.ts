import { describe, expect, test } from "vitest";
import { seriesLength } from "@/features/errors/useErrorSeries";
import { themeNames } from "@/features/theme/themeNames";
import { themes } from "@/features/theme/themes";

const files = [...new Set(themeNames.map((name) => themes[name].sounds.error))];
const pause = 0.17;

async function decode(src: string) {
  const content = await (await fetch(src)).arrayBuffer();
  const size = content.byteLength;
  const sound = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(content);

  return { size, sound };
}

/** What comes out of the speakers during a whole series. */
async function playSeries(sound: AudioBuffer) {
  const seconds = (seriesLength - 1) * pause + sound.duration;
  const speakers = new OfflineAudioContext(1, Math.ceil(seconds * 44_100), 44_100);

  for (let index = 0; index < seriesLength; index += 1) {
    const source = speakers.createBufferSource();
    source.buffer = sound;
    source.connect(speakers.destination);
    source.start(index * pause);
  }

  return (await speakers.startRendering()).getChannelData(0);
}

const peakOf = (samples: Float32Array) =>
  samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);

/** The loudest 0.1 second, in decibels below the maximum. */
function loudnessOf(samples: Float32Array) {
  const part = 4_410;
  let loudest = 0;

  for (let start = 0; start < samples.length; start += part / 2) {
    const power = samples
      .subarray(start, start + part)
      .reduce((total, sample) => total + sample * sample, 0);
    loudest = Math.max(loudest, power / part);
  }

  return 10 * Math.log10(loudest);
}

test("there are at least ten different sounds", () => {
  expect(files.length).toBeGreaterThanOrEqual(10);
});

describe.each(files)("%s", (src) => {
  test("is small and short, and about as loud as the others", async () => {
    const { size, sound } = await decode(src);
    const loudness = loudnessOf(sound.getChannelData(0));

    expect(size).toBeLessThanOrEqual(20 * 1024);
    // The tenth window comes after 1.53 seconds, and it is quiet after 3.
    expect(sound.duration).toBeLessThanOrEqual(1.25);
    expect(loudness).toBeGreaterThan(-28);
    expect(loudness).toBeLessThan(-12);
  });

  test("is not distorted when ten play over each other", async () => {
    const { sound } = await decode(src);

    expect(peakOf(await playSeries(sound))).toBeLessThan(0.95);
  });
});
