"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import WindowFrame from "@/components/WindowFrame/WindowFrame";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./NotFoundWindow.module.css";

const text = messages.notFound;

/** An error message of the system, for an address that does not exist. */
export default function NotFoundWindow() {
  const { name, definition } = useThemeDefinition();
  const router = useRouter();

  return (
    <main
      data-cy="not-found"
      data-theme={name}
      className={`${styles.screen} ${definition.desktop.background} ${definition.desktop.text}`}
      style={definition.metrics as CSSProperties}
    >
      <div className={styles.place}>
        <WindowFrame title={text.windowTitle}>
          <div className={styles.message}>
            <h1 className={styles.heading}>{text.heading}</h1>
            <p>{text.body}</p>

            {/* A form, so the button also works before the scripts of the page are there. Not a link: the
                looks of the styles for pointed at and pressed only work on buttons. */}
            <form
              action="/"
              className={styles.form}
              onSubmit={(event) => {
                event.preventDefault();
                router.push("/");
              }}
            >
              <button
                type="submit"
                data-cy="not-found-home"
                className={`${styles.button} ${definition.controls.defaultButton}`}
              >
                {text.home}
              </button>
            </form>
          </div>
        </WindowFrame>
      </div>
    </main>
  );
}
