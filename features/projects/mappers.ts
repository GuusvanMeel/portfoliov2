import type {
  DisplayProject,
  Project,
  ProjectInputData,
  ProjectRow,
  ProjectVersion,
} from "@/features/projects/types";

/** Fills in what is missing. Without anything it is an empty version. */
export function completeVersion(version: {
  [Field in keyof ProjectVersion]?: ProjectVersion[Field] | null;
}): ProjectVersion {
  return {
    name: version.name ?? "",
    description: version.description ?? "",
    tags: version.tags ?? [],
    duration: version.duration ?? "",
    layout: version.layout ?? "landscape",
    pictures: version.pictures ?? [],
    githubLink: version.githubLink ?? "",
  };
}

export function mapProjectRowToProject(row: ProjectRow): Project {
  const newest = completeVersion({
    name: row.version_name,
    description: row.description,
    tags: row.tags,
    duration: row.duration,
    layout: row.layout,
    pictures: row.pictures,
    githubLink: row.Github_Link,
  });

  return {
    id: row.id,
    title: row.title,
    desktopIconSrc: row.desktop_icon_src,
    isVisible: row.is_visible,
    updatedAt: row.updated_at,
    // Missing in a database without migration 0003: then every project has one version.
    versions: [newest, ...(row.older_versions ?? []).map(completeVersion)],
  };
}

export function mapUpdateProjectInputToRow({ title, isVisible, versions }: ProjectInputData) {
  const [newest, ...olderVersions] = versions;

  return {
    title,
    is_visible: isVisible,
    updated_at: new Date().toISOString(),
    version_name: newest.name,
    description: newest.description,
    tags: newest.tags,
    duration: newest.duration,
    layout: newest.layout,
    pictures: newest.pictures,
    imagesrc: newest.pictures[0]?.url ?? "",
    Github_Link: newest.githubLink,
    older_versions: olderVersions,
  };
}

export function mapProjectToDisplayProject(project: Project): DisplayProject {
  return {
    id: project.id,
    title: project.title,
    desktopIconSrc: project.desktopIconSrc,
    versions: project.versions,
  };
}
