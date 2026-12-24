import { Project, ProjectRow, ProjectInputData, DisplayProject } from "@/features/projects/types";

export function mapProjectRowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    layout: row.layout ?? "landscape",
    pictures: row.pictures ?? [],
    githubLink: row.Github_Link,
    duration: row.duration,
    tags: row.tags ?? [],
    isVisible: row.is_visible,
    updatedAt: row.updated_at,
    desktopIconSrc: row.desktop_icon_src,
  };
}

export function mapUpdateProjectInputToRow(input: ProjectInputData) {
  return {
    title: input.title,
    description: input.description,
    tags: input.tags,
    duration: input.duration,
    layout: input.layout,
    pictures: input.pictures,
    imagesrc: input.pictures[0]?.url ?? "",
    Github_Link: input.githubLink,
    is_visible: input.isVisible,
    updated_at: new Date().toISOString(),
  };
}
export function mapProjectToDisplayProject(project: Project): DisplayProject {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    tags: project.tags,
    duration: project.duration,
    layout: project.layout,
    pictures: project.pictures,
    githubLink: project.githubLink,
    desktopIconSrc: project.desktopIconSrc,
  };
}
