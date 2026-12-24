"use client";

import { ChevronLeft, ChevronRight, Play, Square } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import ProjectPicture, { type SettledStatus } from "@/components/ProjectPicture/ProjectPicture";
import { messages } from "@/content/en";
import { isGif } from "@/features/images/pictureAddress";
import type { ProjectLayout, ProjectPicture as Picture } from "@/features/projects/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./PictureCarousel.module.css";

const text = messages.apps.project;

type PictureCarouselProps = Readonly<{
  /** Title of the project, used in the texts for screen readers. */
  title: string;
  /** At least one. */
  pictures: Picture[];
  layout: ProjectLayout;
  index: number;
  onIndexChange: (index: number) => void;
}>;

/** What belongs to the time that one picture is shown. */
type Visit = {
  index: number;
  playing: boolean;
  /** False for the picture the window opened with: that one is not announced. */
  announced: boolean;
  /** Status of the pictures that are on the page now, by index. */
  settled: Partial<Record<number, SettledStatus>>;
};

/** Shows one picture at a time. Knows which picture is current, but does not remember it. */
export default function PictureCarousel({
  title,
  pictures,
  layout,
  index,
  onIndexChange,
}: PictureCarouselProps) {
  const { definition } = useThemeDefinition();
  const prefersReducedMotion = useReducedMotion();
  const [visit, setVisit] = useState<Visit>({
    index,
    playing: !prefersReducedMotion,
    announced: false,
    settled: {},
  });

  const total = pictures.length;
  const wrap = (next: number) => (next + total) % total;
  const isMultiple = total > 1;

  // Another picture became current: it starts as the first time. Only pictures that stay on the page
  // keep their status: the one that was loaded ahead and, with two pictures, the one before it.
  if (visit.index !== index) {
    const ahead = wrap(index + 1);
    const settled = visit.settled[index]
      ? { [index]: visit.settled[index], [ahead]: visit.settled[ahead] }
      : {};

    setVisit({ index, playing: !prefersReducedMotion, announced: true, settled });
  }

  const status = visit.settled[index];
  const nextIndex = wrap(index + 1);
  // One picture ahead, and only when the visitor no longer waits for the current one.
  const onPage = isMultiple && status ? [index, nextIndex] : [index];

  const nameOf = (picture: number) =>
    pictures[picture].description ||
    (isMultiple ? text.pictureName(title, picture + 1, total) : title);

  function announcement() {
    if (!visit.announced) return "";

    const { description } = pictures[index];
    const shown = description ? text.pictureShown(description, index + 1, total) : nameOf(index);
    return status === "failed" ? `${shown}. ${text.pictureFailed}` : shown;
  }

  function settle(picture: number, result: SettledStatus) {
    setVisit((current) => ({ ...current, settled: { ...current.settled, [picture]: result } }));
  }

  function handleArrowKeys(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;

    event.preventDefault();
    onIndexChange(wrap(index + step));
  }

  const hasGif = isGif(pictures[index].url);
  const buttonClass = `${styles.button} ${definition.controls.button}`;

  return (
    <div role="group" aria-label={text.picturesOf(title)} className={styles.carousel}>
      <div
        data-cy="picture-area"
        className={`${styles.area} ${styles[layout]} ${definition.project.image}`}
      >
        {onPage.map((picture) => (
          <ProjectPicture
            key={picture}
            url={pictures[picture].url}
            label={nameOf(picture)}
            active={picture === index}
            playing={visit.playing}
            onSettled={(result) => settle(picture, result)}
          />
        ))}
      </div>

      {(isMultiple || hasGif) && (
        <div data-cy="picture-bar" className={`${styles.bar} ${definition.project.pictureBar}`}>
          {isMultiple && (
            <div className={styles.browse}>
              <button
                type="button"
                data-cy="picture-previous"
                aria-label={text.previousPicture}
                className={buttonClass}
                onClick={() => onIndexChange(wrap(index - 1))}
                onKeyDown={handleArrowKeys}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>

              <span
                data-cy="picture-position"
                className={styles.position}
                // Wide enough for the longest position, so the next button never moves.
                style={{ minWidth: `${String(total).length * 2 + 2}ch` }}
              >
                {index + 1} / {total}
              </span>

              <button
                type="button"
                data-cy="picture-next"
                aria-label={text.nextPicture}
                className={buttonClass}
                onClick={() => onIndexChange(nextIndex)}
                onKeyDown={handleArrowKeys}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </div>
          )}

          {hasGif && status === "ready" && (
            <button
              type="button"
              data-cy="gif-toggle"
              aria-label={visit.playing ? text.stopGif : text.playGif}
              className={`${buttonClass} ${styles.toggle}`}
              onClick={() => setVisit((current) => ({ ...current, playing: !current.playing }))}
            >
              {visit.playing ? <Square size={14} aria-hidden /> : <Play size={14} aria-hidden />}
            </button>
          )}
        </div>
      )}

      <p aria-live="polite" data-cy="picture-announcement" className={styles.announcement}>
        {announcement()}
      </p>
    </div>
  );
}
