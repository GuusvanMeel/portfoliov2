"use client";

import type { ReactNode } from "react";
import { inputLook } from "@/app/admin/_components/looks";
import PictureListField from "@/app/admin/_components/PictureListField";
import { messages } from "@/content/en";
import { projectLayouts, type ProjectLayout } from "@/features/projects/types";
import type { useProjectForm } from "@/features/projects/useProjectForm";
import { maxVersionNameLength } from "@/features/projects/versionNames";

const text = messages.admin.form;
const control = `${inputLook} px-3 py-2`;

/** The ids of the fields where the cursor can be put. */
export const versionFieldIds = {
  name: "version-name",
  description: "project-description",
};

type VersionFieldsProps = Readonly<{ form: ReturnType<typeof useProjectForm> }>;

/** The fields of the version that is open in the project form. */
export default function VersionFields({ form }: VersionFieldsProps) {
  const { openVersion: version, changeOpenVersion: change } = form;
  const problem = form.problems.get(version.key)?.name;
  const position = form.draft.versions.indexOf(version) + 1;

  return (
    <fieldset
      data-cy="version-fields"
      className="flex flex-col gap-4 min-w-0 border border-neutral-800 rounded-lg p-4"
    >
      <legend className="px-2 text-sm font-medium text-white">
        {text.versionFields(version.name.trim() || text.versionAt(position))}
      </legend>

      <Field id={versionFieldIds.name} label={text.versionName}>
        <input
          id={versionFieldIds.name}
          data-cy="version-name"
          type="text"
          value={version.name}
          aria-invalid={Boolean(problem)}
          aria-describedby={
            problem ? "version-name-hint version-name-problem" : "version-name-hint"
          }
          onChange={(event) => change({ name: event.target.value })}
          className={control}
        />
        <p id="version-name-hint" className="text-sm text-neutral-500">
          {text.versionNameHint(maxVersionNameLength)}
        </p>
        {problem && (
          <p
            id="version-name-problem"
            data-cy="version-name-problem"
            className="text-sm text-red-400"
          >
            {text.versionNameProblems[problem](maxVersionNameLength)}
          </p>
        )}
      </Field>

      <Field id={versionFieldIds.description} label={text.description}>
        <textarea
          id={versionFieldIds.description}
          name="description"
          value={version.description}
          onChange={(event) => change({ description: event.target.value })}
          className={`${control} min-h-80`}
        />
      </Field>

      <Field id="project-tags" label={text.tags}>
        <input
          id="project-tags"
          type="text"
          name="tags"
          value={version.tags}
          onChange={(event) => change({ tags: event.target.value })}
          className={control}
        />
      </Field>

      <Field id="project-duration" label={text.duration}>
        <input
          id="project-duration"
          type="text"
          name="duration"
          value={version.duration}
          onChange={(event) => change({ duration: event.target.value })}
          className={control}
        />
      </Field>

      <Field id="project-layout" label={text.layout}>
        <select
          id="project-layout"
          name="layout"
          value={version.layout}
          onChange={(event) => change({ layout: event.target.value as ProjectLayout })}
          className={control}
        >
          {projectLayouts.map((option) => (
            <option key={option} value={option}>
              {text.layouts[option]}
            </option>
          ))}
        </select>
      </Field>

      <PictureListField form={form} />

      <Field id="project-git" label={text.githubLink}>
        <input
          id="project-git"
          type="text"
          name="git"
          value={version.githubLink}
          onChange={(event) => change({ githubLink: event.target.value })}
          className={control}
        />
      </Field>
    </fieldset>
  );
}

function Field({
  id,
  label,
  children,
}: Readonly<{ id: string; label: string; children: ReactNode }>) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm text-neutral-400">
        {label}
      </label>
      {children}
    </div>
  );
}
