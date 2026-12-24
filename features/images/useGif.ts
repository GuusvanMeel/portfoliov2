"use client";

import { useEffect, useState } from "react";

type LoadedGif = { url: string; file: Blob; still: HTMLImageElement } | { url: string; file: null };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Not a picture"));
    image.src = src;
  });
}

/**
 * Downloads a GIF once, so it can be stopped and started. Browsers cannot stop a GIF themselves:
 * - playing is an `<img>` with `playUrl`, a new address for every start, because only then does a
 *   browser begin at the first image;
 * - stopped is a canvas with `still` drawn on it, which is always the first image.
 */
export function useGif(url: string, playing: boolean) {
  const [loaded, setLoaded] = useState<LoadedGif | null>(null);
  const [playUrl, setPlayUrl] = useState<string | null>(null);

  useEffect(() => {
    const download = new AbortController();
    let stillUrl = "";

    async function load() {
      try {
        const response = await fetch(url, { signal: download.signal });
        if (!response.ok) throw new Error(`Picture answered ${response.status}`);

        const file = await response.blob();
        if (download.signal.aborted) return;

        stillUrl = URL.createObjectURL(file);
        const still = await loadImage(stillUrl);
        if (!download.signal.aborted) setLoaded({ url, file, still });
      } catch {
        if (!download.signal.aborted) setLoaded({ url, file: null });
      }
    }
    void load();

    return () => {
      download.abort();
      if (stillUrl) URL.revokeObjectURL(stillUrl);
    };
  }, [url]);

  const current = loaded?.url === url ? loaded : null;
  const file = current?.file ?? null;

  useEffect(() => {
    if (!file || !playing) return;

    const start = URL.createObjectURL(file);
    // The address belongs to this start and is released with it, so it cannot be made while rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlayUrl(start);

    return () => {
      URL.revokeObjectURL(start);
      setPlayUrl(null);
    };
  }, [file, playing]);

  if (!current) return { status: "loading", playUrl: null, still: null } as const;
  if (!current.file) return { status: "failed", playUrl: null, still: null } as const;

  return { status: "ready", playUrl: playing ? playUrl : null, still: current.still } as const;
}
