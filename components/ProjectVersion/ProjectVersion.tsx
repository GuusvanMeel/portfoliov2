"use client";

import PictureCarousel from "@/components/PictureCarousel/PictureCarousel";
import { messages } from "@/content/en";
import type { ProjectVersion as Version } from "@/features/projects/types";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import { useScrolls } from "@/hooks/useScrolls";
import styles from "./ProjectVersion.module.css";

const text = messages.apps.project;

type ProjectVersionProps = Readonly<{
  /** Title of the project. */
  title: string;
  version: Version;
  pictureIndex: number;
  onPictureChange: (index: number) => void;
}>;

/** The content of one version, in its own layout. Fills its place; only the description scrolls. */
export default function ProjectVersion({
  title,
  version,
  pictureIndex,
  onPictureChange,
}: ProjectVersionProps) {
  const { description, tags, layout, pictures, duration, githubLink } = version;
  const { project } = useThemeDefinition().definition;

  const heading = <h2 className={`${styles.title} ${project.title}`}>{title}</h2>;

  const details = (
    <>
      <div className={styles.meta}>
        <div className={styles.metaGroup}>
          <span className={project.label}>{text.techUsed}</span>

          <div className={styles.chipList}>
            {tags.map((tag) => (
              <span key={tag} className={`${styles.tag} ${project.tag}`}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.metaGroup}>
          <span className={project.label}>{text.timeSpent}</span>
          <span className={`${styles.duration} ${project.duration}`}>{duration}</span>
        </div>

        {githubLink && (
          <a
            href={githubLink}
            target="_blank"
            rel="noreferrer"
            className={`${styles.link} ${project.link}`}
          >
            {text.viewSource}
          </a>
        )}
      </div>

      <span className={project.label}>{text.description}</span>
      <DescriptionBox description={description} />
    </>
  );

  if (pictures.length === 0) {
    return (
      <section className={styles.column}>
        {heading}
        {details}
      </section>
    );
  }

  const carousel = (
    <PictureCarousel
      title={title}
      pictures={pictures}
      layout={layout}
      index={pictureIndex}
      onIndexChange={onPictureChange}
    />
  );

  if (layout === "landscape") {
    return (
      <section className={styles.column}>
        {heading}

        <div className={`${styles.columns} ${styles.landscape}`}>
          {carousel}
          <div className={styles.column}>{details}</div>
        </div>
      </section>
    );
  }

  return (
    <section className={`${styles.columns} ${styles[layout]}`}>
      {carousel}

      <div className={styles.column}>
        {heading}
        {details}
      </div>
    </section>
  );
}

function DescriptionBox({ description }: Readonly<{ description: string }>) {
  const { project, controls } = useThemeDefinition().definition;
  const { ref, scrolls } = useScrolls<HTMLDivElement>();

  // Not every browser lets the keyboard reach a box that scrolls, so it becomes a stop for Tab.
  const reachable = scrolls && { tabIndex: 0, role: "group", "aria-label": text.description };

  return (
    <div
      ref={ref}
      data-cy="description"
      className={`${styles.descriptionBox} ${project.description} ${controls.scrollbar}`}
      {...reachable}
    >
      <p className={styles.description}>{description}</p>
    </div>
  );
}
