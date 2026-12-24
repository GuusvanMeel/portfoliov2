"use client";

import { Plus } from "lucide-react";
import { useRef } from "react";
import { flushSync } from "react-dom";
import { addButtonLook } from "@/app/admin/_components/looks";
import PictureField, { pictureId } from "@/app/admin/_components/PictureField";
import { messages } from "@/content/en";
import type { PictureKey } from "@/features/projects/projectDraft";
import type { useProjectForm } from "@/features/projects/useProjectForm";
import styles from "./PictureListField.module.css";

const text = messages.admin.form;

type PictureListFieldProps = Readonly<{
  form: Pick<
    ReturnType<typeof useProjectForm>,
    "openVersion" | "problems" | "addPicture" | "changePicture" | "movePicture" | "removePicture"
  >;
}>;

const focusOn = (id: string) => document.getElementById(id)?.focus();

/**
 * The pictures of the open version in the project form. Buttons can move or disappear when they are used,
 * so after every change this list decides where the focus goes. `flushSync` puts the change on the
 * page first.
 */
export default function PictureListField({ form }: PictureListFieldProps) {
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const { key: versionKey, pictures } = form.openVersion;
  const problems = form.problems.get(versionKey)?.pictures;

  function add() {
    const key = flushSync(() => form.addPicture());
    focusOn(pictureId(key, "url"));
  }

  function move(key: PictureKey, direction: "up" | "down") {
    flushSync(() => form.movePicture(key, direction));

    // At the end of the list the button that was used can no longer have the focus.
    const button = document.getElementById(pictureId(key, direction)) as HTMLButtonElement;
    const other = direction === "up" ? "down" : "up";
    focusOn(pictureId(key, button.disabled ? other : direction));
  }

  function remove(key: PictureKey, index: number) {
    const neighbour = pictures[index + 1] ?? pictures[index - 1];
    flushSync(() => form.removePicture(key));

    if (neighbour) focusOn(pictureId(neighbour.key, "remove"));
    else addButtonRef.current?.focus();
  }

  return (
    <fieldset className={styles.list}>
      <legend className="text-sm text-neutral-400">{text.pictures}</legend>
      <p className="text-sm text-neutral-500">{text.picturesHint}</p>

      {pictures.length > 0 && (
        <ol className={styles.items}>
          {pictures.map((picture, index) => (
            <PictureField
              key={picture.key}
              picture={picture}
              position={index + 1}
              isLast={index === pictures.length - 1}
              problem={problems?.[picture.key]}
              onChange={(change) => form.changePicture(picture.key, change)}
              onMove={(direction) => move(picture.key, direction)}
              onRemove={() => remove(picture.key, index)}
            />
          ))}
        </ol>
      )}

      <button
        ref={addButtonRef}
        type="button"
        data-cy="add-picture"
        onClick={add}
        className={`${styles.add} ${addButtonLook}`}
      >
        <Plus size={16} aria-hidden />
        {text.addPicture}
      </button>
    </fieldset>
  );
}
