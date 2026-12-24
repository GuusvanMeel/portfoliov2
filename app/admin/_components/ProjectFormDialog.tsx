"use client";

import { X } from "lucide-react";
import type { FormEvent } from "react";
import { flushSync } from "react-dom";
import { pictureId } from "@/app/admin/_components/PictureField";
import VersionFields, { versionFieldIds } from "@/app/admin/_components/VersionFields";
import VersionListField from "@/app/admin/_components/VersionListField";
import { messages } from "@/content/en";
import type { DraftVersion } from "@/features/projects/projectDraft";
import type { Project } from "@/features/projects/types";
import { useProjectForm } from "@/features/projects/useProjectForm";
import { useEscapeKey } from "@/hooks/useEscapeKey";

const text = messages.admin.form;

const confirmEmptyVersions = (versions: DraftVersion[]) =>
  globalThis.confirm(text.confirmEmptyVersions(versions.map(({ name }) => name.trim())));

export default function ProjectFormDialog({
  project,
  onSaved,
  onClose,
}: Readonly<{
  project: Project | null;
  onSaved: (updated: Project) => void;
  onClose: () => void;
}>) {
  const form = useProjectForm(project, onSaved);
  const { draft, isSaving } = form;

  function close() {
    if (isSaving) return;
    if (form.isChanged && !globalThis.confirm(text.confirmDiscard)) return;
    onClose();
  }
  useEscapeKey(close);

  // Not the `action` of the form: React would empty the fields after a failed save.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Opens the version with the mistake first, so its field is on the page.
    const wrong = flushSync(() => form.submit(confirmEmptyVersions));
    if (!wrong) return;

    const id =
      wrong.field === "picture" ? pictureId(wrong.key, "url") : versionFieldIds[wrong.field];
    document.getElementById(id)?.focus();
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm z-9999 p-4">
      <div className="relative w-full max-w-2xl bg-[#141414] border border-neutral-800 rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={close}
          disabled={isSaving}
          className="absolute top-3 right-3 p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition disabled:opacity-50"
          aria-label={text.close}
        >
          <X size={18} />
        </button>

        <form
          data-cy="edit-project-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 px-6 py-6"
        >
          <h2 className="text-xl font-semibold text-white pr-8">
            {project ? text.editTitle : text.createTitle}
          </h2>

          <div className="flex flex-col gap-1">
            <label htmlFor="project-title" className="text-sm text-neutral-400">
              {text.title}
            </label>
            <input
              id="project-title"
              type="text"
              required
              name="title"
              value={draft.title}
              onChange={(event) => form.changeProject({ title: event.target.value })}
              className="bg-neutral-900 border border-neutral-700 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="project-visibility" className="text-sm text-neutral-400">
              {text.visibility}
            </label>

            <label
              htmlFor="project-visibility"
              data-cy="form-visibility-toggle"
              className="inline-flex items-center gap-3 cursor-pointer"
            >
              <input
                id="project-visibility"
                data-cy="form-visibility-checkbox"
                type="checkbox"
                name="isVisible"
                checked={draft.isVisible}
                onChange={(event) => form.changeProject({ isVisible: event.target.checked })}
                className="sr-only peer"
              />

              <div className="relative w-11 h-6 bg-neutral-900 border border-neutral-700 rounded-full transition-colors peer-checked:bg-green-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />

              <span data-cy="form-visibility-status" className="text-sm text-neutral-400">
                {draft.isVisible ? text.visibleOnPortfolio : text.hiddenOnPortfolio}
              </span>
            </label>
          </div>

          <VersionListField form={form} />
          {/* The key gives every version its own fields, so nothing of the last one stays behind. */}
          <VersionFields key={form.openVersion.key} form={form} />

          {form.saveFailed && (
            <p data-cy="save-error" role="alert" className="text-sm text-red-400">
              {text.saveFailed}
            </p>
          )}

          <button
            data-cy="save-project"
            type="submit"
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-md text-white text-sm font-medium transition disabled:opacity-50 mt-2"
          >
            {isSaving ? text.saving : text.save}
          </button>
        </form>
      </div>
    </div>
  );
}
