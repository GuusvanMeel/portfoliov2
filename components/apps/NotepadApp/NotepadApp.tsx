"use client";

import { useEffect, useRef, useState } from "react";
import { messages } from "@/content/en";
import { longestNote, readNote, saveNote } from "@/features/notepad/note";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./NotepadApp.module.css";

type NotepadAppProps = Readonly<{
  /** Changes every time the window comes to the front. The visitor can type at once then. */
  frontCount: number;
}>;

export default function NotepadApp({ frontCount }: NotepadAppProps) {
  const { controls } = useThemeDefinition().definition;
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(readNote);

  useEffect(() => field.current?.focus(), [frontCount]);

  return (
    <textarea
      ref={field}
      data-cy="notepad-text"
      aria-label={messages.apps.notepad.fieldLabel}
      className={`${styles.field} ${controls.textField} ${controls.scrollbar}`}
      maxLength={longestNote}
      spellCheck={false}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        saveNote(event.target.value);
      }}
    />
  );
}
