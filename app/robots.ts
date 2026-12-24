import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

/** Forbids nothing: search engines must be able to read that a private page may not be listed. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
