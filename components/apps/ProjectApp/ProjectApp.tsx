"use client";

import ProjectVersion from "@/components/ProjectVersion/ProjectVersion";
import VersionTabs from "@/components/VersionTabs/VersionTabs";
import { messages } from "@/content/en";
import type { DisplayProject } from "@/features/projects/types";
import styles from "./ProjectApp.module.css";

type ProjectAppProps = Readonly<{
  project: DisplayProject;
  versionIndex: number;
  onVersionChange: (index: number) => void;
  pictureIndex: number;
  onPictureChange: (index: number) => void;
}>;

/** A project with its versions. Does not remember what is chosen: that belongs to its window. */
export default function ProjectApp({
  project: { title, versions },
  versionIndex,
  onVersionChange,
  pictureIndex,
  onPictureChange,
}: ProjectAppProps) {
  const version = versions[versionIndex];

  // The key makes the content new for every choice: the description starts at the top, a GIF starts
  // as the first time, and only the pictures of this version are on the page.
  const content = (
    <ProjectVersion
      key={versionIndex}
      title={title}
      version={version}
      pictureIndex={pictureIndex}
      onPictureChange={onPictureChange}
    />
  );

  return (
    <article data-cy="project" data-layout={version.layout} className={styles.project}>
      {versions.length > 1 ? (
        <VersionTabs
          label={messages.apps.project.versionsOf(title)}
          names={versions.map(({ name }) => name)}
          chosen={versionIndex}
          onChoose={onVersionChange}
        >
          {content}
        </VersionTabs>
      ) : (
        content
      )}
    </article>
  );
}
