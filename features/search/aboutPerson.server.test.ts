import { describe, expect, test } from "vitest";
import { publicProfiles, siteName, siteUrl } from "@/config/site";
import { aboutPerson, asScriptText } from "@/features/search/aboutPerson";

describe("the information about the person", () => {
  test("names the site, the person, the profession and the public profiles", () => {
    expect(aboutPerson()).toEqual({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebSite", name: siteName, url: siteUrl },
        {
          "@type": "ProfilePage",
          url: siteUrl,
          mainEntity: {
            "@type": "Person",
            name: "Guus van Meel",
            jobTitle: "Software Developer",
            url: siteUrl,
            sameAs: [...publicProfiles],
          },
        },
      ],
    });
  });

  test("has only complete addresses as profiles", () => {
    expect(publicProfiles).toEqual([
      "https://github.com/GuusvanMeel",
      "https://www.linkedin.com/in/guus-van-meel-506492170/",
    ]);
    for (const profile of publicProfiles) expect(new URL(profile).protocol).toBe("https:");
  });

  test("holds no way to contact or visit the person", () => {
    const text = asScriptText(aboutPerson());

    expect(text).not.toMatch(/email|telephone|address|@[\w-]+\.\w/i);
  });

  test("cannot end the script it is in", () => {
    const text = asScriptText({ name: "</script><script>alert(1)</script>" });

    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
