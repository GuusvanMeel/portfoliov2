import type { Project } from "@/features/projects/types";

/** The moment of the latest change of these projects, or nothing when no date is known. */
export function lastChangeOf(projects: Pick<Project, "updatedAt">[]): Date | undefined {
  // An empty value must not become 1970.
  const moments = projects
    .map(({ updatedAt }) => (updatedAt ? Date.parse(updatedAt) : NaN))
    .filter((moment) => !Number.isNaN(moment));

  return moments.length > 0 ? new Date(Math.max(...moments)) : undefined;
}
