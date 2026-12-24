import { publicProfiles, siteName, siteUrl } from "@/config/site";
import { messages } from "@/content/en";

const { author, profession } = messages.site;

/** Who the site is about, in the format of search engines (schema.org). Only public information. */
export const aboutPerson = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: siteName, url: siteUrl },
    {
      "@type": "ProfilePage",
      url: siteUrl,
      mainEntity: {
        "@type": "Person",
        name: author,
        jobTitle: profession,
        url: siteUrl,
        sameAs: publicProfiles,
      },
    },
  ],
});

/** JSON that cannot end the script element it is in. */
export const asScriptText = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
