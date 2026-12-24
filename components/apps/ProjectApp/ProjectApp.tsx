"use client";

import PictureCarousel from "@/components/PictureCarousel/PictureCarousel";
import type { DisplayProject } from "@/features/projects/types";
import { messages } from "@/content/en";
import { useThemeDefinition } from "@/features/theme/useThemeDefinition";
import styles from "./ProjectApp.module.css";

const text = messages.apps.project;

type ProjectAppProps = Readonly<{
  project: DisplayProject;
  pictureIndex: number;
  onPictureChange: (index: number) => void;
}>;

export default function ProjectApp({ project, pictureIndex, onPictureChange }: ProjectAppProps) {
  const { title, description, tags, layout, pictures, duration, githubLink } = project;
  const { definition } = useThemeDefinition();
  const hasPictures = pictures.length > 0;

  const carousel = hasPictures && (
    <PictureCarousel
      title={title}
      pictures={pictures}
      layout={layout}
      index={pictureIndex}
      onIndexChange={onPictureChange}
    />
  );

  const meta = (
    <div className={styles.meta}>
      <div className={styles.metaGroup}>
        <span className={definition.project.label}>{text.techUsed}</span>

        <div className={styles.chipList}>
          {tags.map((tag) => (
            <span key={tag} className={`${styles.tag} ${definition.project.tag}`}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.metaGroup}>
        <span className={definition.project.label}>{text.timeSpent}</span>

        <span className={`${styles.duration} ${definition.project.duration}`}>{duration}</span>
      </div>

      {githubLink && (
        <a
          href={githubLink}
          target="_blank"
          rel="noreferrer"
          className={`${styles.link} ${definition.project.link}`}
        >
          {text.viewSource}
        </a>
      )}
    </div>
  );

  const descriptionBlock = (
    <div
      className={`${styles.descriptionBlock} ${definition.project.description} ${definition.controls.scrollbar}`}
    >
      <p className={styles.description}>{description}</p>
    </div>
  );

  return (
    <article data-cy="project" data-layout={layout} className={styles.project}>
      {!hasPictures && (
        <section className={styles.textLayout}>
          <h2 className={`${styles.title} ${definition.project.title}`}>{title}</h2>
          {meta}

          <span className={definition.project.label}>{text.description}</span>
          {descriptionBlock}
        </section>
      )}

      {hasPictures && layout === "landscape" && (
        <section className={styles.landscapeLayout}>
          <h2 className={`${styles.title} ${definition.project.title}`}>{title}</h2>

          <div className={styles.landscapeGrid}>
            {carousel}

            <div className={styles.sideInfo}>
              {meta}

              <span className={definition.project.label}>{text.description}</span>
              {descriptionBlock}
            </div>
          </div>
        </section>
      )}

      {hasPictures && layout === "block" && (
        <section className={styles.blockLayout}>
          <div className={styles.mediaColumn}>
            {carousel}
            {meta}
          </div>

          <div className={styles.contentColumn}>
            <h2 className={`${styles.title} ${definition.project.title}`}>{title}</h2>
            <span className={definition.project.label}>{text.description}</span>
            {descriptionBlock}
          </div>
        </section>
      )}

      {hasPictures && layout === "mobile" && (
        <section className={styles.mobileLayout}>
          <div className={styles.mobileMediaColumn}>{carousel}</div>

          <div className={styles.contentColumn}>
            <h2 className={`${styles.title} ${definition.project.title}`}>{title}</h2>
            {meta}

            <span className={definition.project.label}>{text.description}</span>
            {descriptionBlock}
          </div>
        </section>
      )}
    </article>
  );
}
