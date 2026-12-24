// Projects for component and unit tests.

import type { Project, ProjectVersion } from "@/features/projects/types";

export const testVersion = (change: Partial<ProjectVersion> = {}): ProjectVersion => ({
  name: "",
  description: "A retro desktop portfolio",
  tags: ["Next.js", "TypeScript"],
  duration: "3 months",
  layout: "landscape",
  pictures: [],
  githubLink: "https://github.com/example/portfolio",
  ...change,
});

export const testProject = (change: Partial<Project> = {}): Project => ({
  id: 7,
  title: "Portfolio",
  desktopIconSrc: "icon.png",
  isVisible: true,
  updatedAt: "2026-02-01T00:00:00.000Z",
  versions: [testVersion()],
  ...change,
});
