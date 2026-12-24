import { expect, test } from "vitest";
import robots from "@/app/robots";
import { siteUrl } from "@/config/site";

test("search engines may read every page and find the list of pages", () => {
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  });
});
