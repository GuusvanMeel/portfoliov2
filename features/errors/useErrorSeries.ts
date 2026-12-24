import { useEffect, useEffectEvent, useRef, useState } from "react";
import { messages } from "@/content/en";
import { loadSound, playSound } from "@/features/errors/errorSound";
import { pickMessages } from "@/features/errors/pickMessages";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import type { ErrorMessage, Position } from "@/features/windows/types";
import { getCascade, type WorkArea } from "@/features/windows/windowPlacement";

export const seriesLength = 10;
/** Milliseconds between two windows: ten windows within two seconds. */
const pause = 170;
/** About the size of an error window, to put the row in the middle. */
const windowSize = { width: 340, height: 170 };

type Series = { messages: ErrorMessage[]; places: Position[]; shown: number };

type ErrorSeriesOptions = {
  /** How many error windows are open. */
  openCount: number;
  openError: (message: ErrorMessage, position: Position) => void;
  closeErrors: () => void;
  getArea: () => WorkArea;
};

/** The error windows of the DO NOT PRESS icon: one after another, each with a sound. */
export function useErrorSeries({ openCount, openError, closeErrors, getArea }: ErrorSeriesOptions) {
  const { system, sounds } = useThemeDefinition().definition;
  const iconRef = useRef<HTMLButtonElement>(null);
  const hadErrors = useRef(false);
  const [series, setSeries] = useState<Series | null>(null);
  const running = series !== null && series.shown < seriesLength;

  const start = () => {
    if (running) return;

    const { general, own } = messages.errors;
    closeErrors();
    setSeries({
      messages: pickMessages(general, own[system.family], seriesLength),
      places: getCascade(seriesLength, windowSize, getArea()),
      shown: 0,
    });
  };

  const showNext = useEffectEvent((current: Series) => {
    openError(current.messages[current.shown], current.places[current.shown]);
    void playSound(sounds.error);
    setSeries({ ...current, shown: current.shown + 1 });
  });

  useEffect(() => {
    if (!series || series.shown === seriesLength) return;

    const timer = setTimeout(() => showNext(series), series.shown === 0 ? 0 : pause);
    return () => clearTimeout(timer);
  }, [series]);

  // After the last window the visitor is back where the series began.
  useEffect(() => {
    if (openCount > 0) {
      hadErrors.current = true;
    } else if (hadErrors.current && !running) {
      hadErrors.current = false;
      if (document.activeElement === document.body) iconRef.current?.focus();
    }
  }, [openCount, running]);

  return { iconRef, running, start, prepare: () => void loadSound(sounds.error) };
}
