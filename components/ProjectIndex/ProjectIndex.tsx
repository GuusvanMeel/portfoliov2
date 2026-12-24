import { messages } from "@/content/en";
import type { Project } from "@/features/projects/types";

/**
 * The text of the newest version of every project, for readers that open no windows. It must say the
 * same as the windows: search engines do not accept hidden text that is only there for them.
 */
export default function ProjectIndex({ projects }: Readonly<{ projects: Project[] }>) {
  return projects.map(({ id, title, versions: [{ description, tags }] }) => (
    <article key={id}>
      <h2>{title}</h2>

      {description && <p>{description}</p>}

      {tags.length > 0 && (
        <>
          <p>{messages.apps.project.techUsed}</p>
          <ul>
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </>
      )}
    </article>
  ));
}
