export const projectLayouts = ["landscape", "block", "mobile"] as const;

/** How a project window arranges its pictures and text. */
export type ProjectLayout = (typeof projectLayouts)[number];

export type ProjectPicture = {
  url: string;
  description: string; // for screen readers; may be empty
};

/** One state of a project, such as "v1". */
export type ProjectVersion = {
  name: string; // may be empty when it is the only one
  description: string;
  tags: string[];
  duration: string;
  layout: ProjectLayout;
  pictures: ProjectPicture[]; // the first one is the cover
  githubLink: string;
};

export type Project = {
  // Complete project as the app uses it after mapping from the database
  id: number;
  title: string;
  desktopIconSrc: string;
  isVisible: boolean;
  updatedAt: string;
  versions: ProjectVersion[]; // newest first, never empty
};

/** Only the project data needed to show a project publicly. */
export type DisplayProject = Pick<Project, "id" | "title" | "desktopIconSrc" | "versions">;

/** Data needed to create or update a project from the admin form. */
export type ProjectInputData = Pick<Project, "title" | "isVisible" | "versions">;

export type ProjectRow = {
  // Raw project row as it comes from Supabase
  id: number;
  title: string;
  desktop_icon_src: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
  // The newest version. The previous version of the site only knows these columns.
  version_name: string;
  description: string | null;
  tags: string[] | null;
  duration: string | null;
  layout: ProjectLayout;
  pictures: ProjectPicture[];
  imagesrc: string; // the address of the cover, for the previous version of the site
  Github_Link: string | null;
  // The other versions, newest first.
  older_versions: ProjectVersion[];
};
