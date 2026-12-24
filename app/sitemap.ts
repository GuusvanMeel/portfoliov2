import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { getVisibleProjects } from "@/features/projects/actions";
import { lastChangeOf } from "@/features/search/lastChange";

/** Only the home page may be found. Reading the projects makes this list new for every request. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: siteUrl, lastModified: lastChangeOf(await getVisibleProjects()) }];
}
