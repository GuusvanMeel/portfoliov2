"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { messages } from "@/content/en";
import { projectImage } from "@/features/images/imageUrls";
import { findPictureProblem, isGif } from "@/features/images/pictureAddress";
import { useGif } from "@/features/images/useGif";
import styles from "./ProjectPicture.module.css";

export type SettledStatus = "ready" | "failed";
type PictureStatus = "loading" | SettledStatus;

type ProjectPictureProps = Readonly<{
  /** The address as it is saved. */
  url: string;
  /** Text for screen readers. */
  label: string;
  /** False while the picture is only loaded ahead: hidden, and a GIF does not play. */
  active: boolean;
  /** Only used for a GIF. */
  playing: boolean;
  /** Called when the picture is there or has failed. */
  onSettled: (status: SettledStatus) => void;
}>;

/** One picture that fills the picture area, or a message when it cannot be shown. */
export default function ProjectPicture(props: ProjectPictureProps) {
  // An address the site may not use is a broken picture; nothing is asked from that place.
  if (findPictureProblem(props.url)) return <PictureBox {...props} status="failed" />;
  if (isGif(props.url)) return <GifPicture {...props} />;

  return <StillPicture {...props} />;
}

function StillPicture(props: ProjectPictureProps) {
  const [status, setStatus] = useState<PictureStatus>("loading");
  // next/image loads the picture again when it gets another function here.
  const handleError = useCallback(() => setStatus("failed"), []);

  return (
    <PictureBox {...props} status={status}>
      <Image
        src={projectImage.window(props.url)}
        alt={props.label}
        fill
        unoptimized // keeps the real size, so a small picture is not enlarged
        loading="eager" // also while it is hidden, to load it ahead
        className={styles.picture}
        onLoad={() => setStatus("ready")}
        onError={handleError}
      />
    </PictureBox>
  );
}

function GifPicture(props: ProjectPictureProps) {
  const isPlaying = props.active && props.playing;
  const { status, playUrl, still } = useGif(projectImage.windowGif(props.url), isPlaying);
  const [shownUrl, setShownUrl] = useState<string | null>(null);
  const isShown = playUrl !== null && playUrl === shownUrl;

  return (
    <PictureBox {...props} status={status} isPlaying={isPlaying}>
      {/* The still stays until the moving picture is drawn, so nothing flashes. */}
      {still && !isShown && <GifStill image={still} label={props.label} />}
      {playUrl && (
        // The address only exists in this browser, so next/image has nothing to add.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={playUrl}
          src={playUrl}
          alt={isShown ? props.label : ""}
          className={styles.picture}
          onLoad={() => setShownUrl(playUrl)}
        />
      )}
    </PictureBox>
  );
}

function GifStill({ image, label }: Readonly<{ image: HTMLImageElement; label: string }>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    canvasRef.current?.getContext("2d")?.drawImage(image, 0, 0);
  }, [image]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      width={image.naturalWidth}
      height={image.naturalHeight}
      className={styles.picture}
    />
  );
}

type PictureBoxProps = ProjectPictureProps &
  Readonly<{ status: PictureStatus; isPlaying?: boolean; children?: React.ReactNode }>;

function PictureBox({ status, isPlaying, active, onSettled, children }: PictureBoxProps) {
  const onSettledRef = useRef(onSettled);

  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  useEffect(() => {
    if (status !== "loading") onSettledRef.current(status);
  }, [status]);

  return (
    <div
      data-cy="picture"
      data-status={status}
      data-active={active}
      data-playing={isPlaying}
      hidden={!active}
      className={styles.box}
    >
      {status === "failed" ? (
        <p className={styles.failed}>{messages.apps.project.pictureFailed}</p>
      ) : (
        children
      )}
    </div>
  );
}
