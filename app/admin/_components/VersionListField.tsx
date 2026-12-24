"use client";

import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { addButtonLook, iconButtonLook } from "@/app/admin/_components/looks";
import { messages } from "@/content/en";
import type { DraftVersion, VersionProblems } from "@/features/projects/projectDraft";
import type { useProjectForm } from "@/features/projects/useProjectForm";
import styles from "./VersionListField.module.css";

const text = messages.admin.form;

const countProblems = (problems?: VersionProblems) =>
  problems ? Object.keys(problems.pictures).length + (problems.name ? 1 : 0) : 0;

type VersionListFieldProps = Readonly<{
  form: Pick<
    ReturnType<typeof useProjectForm>,
    | "draft"
    | "openVersion"
    | "problems"
    | "showVersion"
    | "addVersion"
    | "moveVersion"
    | "removeVersion"
  >;
}>;

/** The versions of a project in the project form, newest first. Clicking a name opens its fields. */
export default function VersionListField({ form }: VersionListFieldProps) {
  const { versions } = form.draft;

  function remove(version: DraftVersion, label: string) {
    if (globalThis.confirm(text.confirmRemoveVersion(label))) form.removeVersion(version.key);
  }

  return (
    <fieldset className={styles.list}>
      <legend className="text-sm text-neutral-400">{text.versions}</legend>
      <p className="text-sm text-neutral-500">{text.versionsHint}</p>

      <button
        type="button"
        data-cy="version-add"
        onClick={() => form.addVersion()}
        className={`${styles.add} ${addButtonLook}`}
      >
        <Plus size={16} aria-hidden />
        {text.addVersion}
      </button>

      <ol className={styles.items}>
        {versions.map((version, index) => {
          const isOpen = version === form.openVersion;
          const label = version.name.trim() || text.versionAt(index + 1);
          const problemCount = countProblems(form.problems.get(version.key));

          return (
            <li
              key={version.key}
              data-cy="version-item"
              data-open={isOpen}
              className={`${styles.item} rounded-lg border ${
                isOpen ? "border-blue-500 bg-blue-950/40" : "border-neutral-800 bg-neutral-950/40"
              }`}
            >
              <button
                type="button"
                data-cy="version-open"
                aria-current={isOpen}
                onClick={() => form.showVersion(version.key)}
                className={styles.open}
              >
                <span className={`${styles.name} text-white ${isOpen ? "font-semibold" : ""}`}>
                  {version.name.trim() || text.versionWithoutName}
                </span>
                {isOpen && <span className="text-sm text-blue-300">{text.versionOpen}</span>}
                {index === 0 && (
                  <span data-cy="version-newest" className="text-sm text-neutral-400">
                    {text.newestVersion}
                  </span>
                )}
                {problemCount > 0 && (
                  <span data-cy="version-problems" className="text-sm text-red-400">
                    {text.versionProblems(problemCount)}
                  </span>
                )}
              </button>

              <div className={styles.buttons}>
                <IconButton
                  part="up"
                  label={text.moveVersionUp(label)}
                  icon={<ArrowUp size={16} />}
                  disabled={index === 0}
                  onClick={() => form.moveVersion(version.key, "up")}
                />
                <IconButton
                  part="down"
                  label={text.moveVersionDown(label)}
                  icon={<ArrowDown size={16} />}
                  disabled={index === versions.length - 1}
                  onClick={() => form.moveVersion(version.key, "down")}
                />
                <IconButton
                  part="copy"
                  label={text.copyVersion(label)}
                  icon={<Copy size={16} />}
                  onClick={() => form.addVersion(version.key)}
                />
                <IconButton
                  part="remove"
                  label={text.removeVersion(label)}
                  icon={<Trash2 size={16} />}
                  disabled={versions.length === 1}
                  onClick={() => remove(version, label)}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </fieldset>
  );
}

type IconButtonProps = Readonly<{
  part: "up" | "down" | "copy" | "remove";
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}>;

function IconButton({ part, label, icon, disabled, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      data-cy={`version-${part}`}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`${styles.button} ${iconButtonLook}`}
    >
      {icon}
    </button>
  );
}
