"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { pictureHosts } from "@/config/pictureHosts";
import { messages } from "@/content/en";
import { projectImage } from "@/features/images/imageUrls";
import { findPictureProblem, type PictureProblem } from "@/features/images/pictureAddress";
import type { ProjectPicture } from "@/features/projects/types";
import type { DraftPicture, PictureKey } from "@/features/projects/useProjectForm";
import styles from "./PictureField.module.css";

const text = messages.admin.form;

const inputLook =
  "bg-neutral-900 border border-neutral-700 rounded-md text-white focus:outline-none focus:border-blue-500 aria-invalid:border-red-500";
const buttonLook =
  "text-neutral-300 bg-neutral-900 border border-neutral-700 rounded-md hover:bg-neutral-800 hover:text-white transition disabled:opacity-40 disabled:pointer-events-none";

export type PicturePart = "url" | "description" | "up" | "down" | "remove";

/** The id of a part of a picture, so the focus can go there. */
export const pictureId = (key: PictureKey, part: PicturePart) => `picture-${key}-${part}`;

type PictureFieldProps = Readonly<{
  picture: DraftPicture;
  /** Counted from 1. */
  position: number;
  isLast: boolean;
  problem?: PictureProblem;
  onChange: (change: Partial<ProjectPicture>) => void;
  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
}>;

/** One picture in the project form. */
export default function PictureField({
  picture,
  position,
  isLast,
  problem,
  onChange,
  onMove,
  onRemove,
}: PictureFieldProps) {
  const { key, url, description } = picture;
  const problemId = `picture-${key}-problem`;
  const address = url.trim();

  const button = (part: PicturePart, label: string, icon: ReactNode, onClick: () => void) => (
    <button
      type="button"
      id={pictureId(key, part)}
      data-cy={`picture-${part}`}
      aria-label={label}
      title={label}
      disabled={(part === "up" && position === 1) || (part === "down" && isLast)}
      onClick={onClick}
      className={`${styles.button} ${buttonLook}`}
    >
      {icon}
    </button>
  );

  return (
    <li
      data-cy="picture-field"
      className={`${styles.field} border border-neutral-800 rounded-lg bg-neutral-950/40`}
    >
      <div className={styles.inputs}>
        <div className={styles.input}>
          <label htmlFor={pictureId(key, "url")} className="text-sm text-neutral-400">
            {text.pictureUrl(position)}
          </label>
          <input
            id={pictureId(key, "url")}
            data-cy="picture-url"
            type="text"
            value={url}
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? problemId : undefined}
            onChange={(event) => onChange({ url: event.target.value })}
            className={`${styles.control} ${inputLook}`}
          />
          {problem && (
            <p id={problemId} data-cy="picture-problem" className="text-sm text-red-400">
              {text.pictureProblems[problem](pictureHosts())}
            </p>
          )}
        </div>

        <div className={styles.input}>
          <label htmlFor={pictureId(key, "description")} className="text-sm text-neutral-400">
            {text.pictureDescription(position)}
          </label>
          <input
            id={pictureId(key, "description")}
            data-cy="picture-description"
            type="text"
            value={description}
            onChange={(event) => onChange({ description: event.target.value })}
            className={`${styles.control} ${inputLook}`}
          />
        </div>
      </div>

      <div className={styles.side}>
        <div className={`${styles.preview} border border-neutral-700 rounded-md bg-neutral-900`}>
          {findPictureProblem(address) === null && (
            <PicturePreview key={address} url={address} position={position} />
          )}
        </div>

        <div className={styles.buttons}>
          {button("up", text.movePictureUp(position), <ArrowUp size={16} />, () => onMove("up"))}
          {button("down", text.movePictureDown(position), <ArrowDown size={16} />, () =>
            onMove("down"),
          )}
          {button("remove", text.removePicture(position), <Trash2 size={16} />, onRemove)}
        </div>
      </div>
    </li>
  );
}

/** Only for an address the site may use: next/image refuses every other one. */
function PicturePreview({ url, position }: Readonly<{ url: string; position: number }>) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <p data-cy="picture-warning" role="status" className={`${styles.warning} text-amber-400`}>
        {text.pictureNotLoaded}
      </p>
    );
  }

  return (
    <Image
      data-cy="picture-preview"
      src={projectImage.formPreview(url)}
      alt={text.picturePreview(position)}
      fill
      sizes="200px"
      className={styles.image}
      onError={() => setFailed(true)}
    />
  );
}
