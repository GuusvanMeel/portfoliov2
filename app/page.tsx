import type { Metadata } from "next";
import Desktop from "@/components/Desktop/Desktop";
import ProjectIndex from "@/components/ProjectIndex/ProjectIndex";
import { siteName } from "@/config/site";
import { getVisibleProjects } from "@/features/projects/actions";
import { aboutPerson, asScriptText } from "@/features/search/aboutPerson";
import linkPreview from "@/features/search/linkPreview.jpg";
import { messages } from "@/content/en";
import { Analytics } from "@vercel/analytics/next";

const { intro, description, linkPreviewAlt } = messages.site;

const { src: url, width, height } = linkPreview;

export const metadata: Metadata = {
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  // The title and description of a shared link are those of the page.
  openGraph: {
    url: "/",
    siteName,
    type: "website",
    locale: "en_US",
    images: [{ url, width, height, alt: linkPreviewAlt }],
  },
};

export default async function Home() {
  const projects = await getVisibleProjects();

  return (
    <main className="h-screen overflow-hidden bg-teal-700">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: asScriptText(aboutPerson()) }}
      />

      {/* For screen readers and search engines: windows only exist in the browser. */}
      <section data-cy="project-index" className="sr-only" aria-labelledby="portfolio-title">
        <h1 id="portfolio-title">{intro.heading}</h1>

        <p>{intro.summary}</p>

        <p>{intro.navigation}</p>

        <ProjectIndex projects={projects} />
      </section>

      <Desktop projects={projects} />
      <Analytics />
    </main>
  );
}
