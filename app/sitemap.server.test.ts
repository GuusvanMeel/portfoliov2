import { describe, expect, test, vi } from "vitest";
import { siteUrl } from "@/config/site";
import { testProject } from "@/features/projects/projectTestHelpers";

const getVisibleProjects = vi.fn();
vi.mock("@/features/projects/actions", () => ({ getVisibleProjects }));

const { default: sitemap } = await import("@/app/sitemap");

describe("the list of pages for search engines", () => {
  test("holds only the home page, with the date of the last change", async () => {
    getVisibleProjects.mockResolvedValue([
      testProject({ updatedAt: "2026-02-01T00:00:00Z" }),
      testProject({ updatedAt: "2026-05-01T00:00:00Z" }),
    ]);

    expect(await sitemap()).toEqual([
      { url: siteUrl, lastModified: new Date("2026-05-01T00:00:00Z") },
    ]);
  });

  // An unreachable database gives an empty list too (features/projects/actions.server.test.ts).
  test("gives no date without projects", async () => {
    getVisibleProjects.mockResolvedValue([]);

    expect(await sitemap()).toEqual([{ url: siteUrl }]);
  });
});
