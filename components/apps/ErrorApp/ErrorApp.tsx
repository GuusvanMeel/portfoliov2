"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ErrorApp.module.css";

type ErrorAppProps = Readonly<{
  text: string;
  /** Whether the button gets the focus, so Enter closes the window. */
  takesFocus: boolean;
  onClose: () => void;
}>;

/** False when the visitor is busy somewhere else, such as in a text field. */
function focusIsFree() {
  const current = document.activeElement;

  return (
    !current ||
    current === document.body ||
    current.closest('[data-desktop-icon], [data-window-type="error"]') !== null
  );
}

export default function ErrorApp({ text, takesFocus, onClose }: ErrorAppProps) {
  const { controls } = useThemeDefinition().definition;
  const button = useRef<HTMLButtonElement>(null);
  const textId = useId();

  useEffect(() => {
    if (takesFocus && focusIsFree()) button.current?.focus();
  }, [takesFocus]);

  return (
    <div className={styles.error}>
      <div className={styles.message}>
        <Image src="/icons/error.svg" alt="" width={32} height={32} unoptimized draggable={false} />
        <p id={textId} data-cy="error-message" className={styles.text}>
          {text}
        </p>
      </div>

      <button
        ref={button}
        type="button"
        data-cy="error-ok"
        aria-describedby={textId}
        className={`${styles.button} ${controls.defaultButton}`}
        onClick={onClose}
        onKeyDown={(event) => {
          // A key that is held down must not close all windows in a moment.
          if (event.repeat) event.preventDefault();
        }}
      >
        {messages.apps.error.ok}
      </button>
    </div>
  );
}
