// What the server gives to a reader that runs no scripts, such as a search engine.

export const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

/** The page as the server sends it, also when the address does not exist. */
export const answerOf = (path: string) =>
  cy.request({ url: path, failOnStatusCode: false }).then(({ status, body }) => ({
    status,
    html: body as string,
    page: parse(body),
  }));

/** The values of a tag in the head: `description`, `og:title` and so on. */
export const tagsOf = (page: Document, name: string) =>
  [...page.querySelectorAll<HTMLMetaElement>(`meta[name="${name}"], meta[property="${name}"]`)].map(
    ({ content }) => content,
  );

export const canonicalsOf = (page: Document) =>
  [...page.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')].map(({ href }) => href);

const textsOf = (parent: ParentNode, selector: string) =>
  [...parent.querySelectorAll(selector)].map(({ textContent }) => textContent);

/** The projects in the part of the home page for screen readers and search engines. */
export const readableProjects = (page: Document) =>
  [...page.querySelectorAll('[data-cy="project-index"] article')].map((article) => {
    const [title] = textsOf(article, "h2");
    const [description] = textsOf(article, "h2 + p");
    return { title, description, tags: textsOf(article, "li") };
  });

/** Checks what a search engine can read about a project, or that it can read nothing of it. */
export const expectReadableProject = (
  title: string,
  expected: { description: string; tags: string[] } | null,
) =>
  answerOf("/").then(({ html, page }) => {
    const found = readableProjects(page).filter((project) => project.title === title);
    expect(found, `readable text of ${title}`).to.deep.eq(expected ? [{ title, ...expected }] : []);
    if (!expected) expect(html.includes(title), `${title} anywhere on the page`).to.eq(false);
  });

/** The date in the list of pages for search engines. */
export const lastChange = () =>
  cy.request("/sitemap.xml").then(({ body }) => {
    const [, date] = /<lastmod>(.+)<\/lastmod>/.exec(body)!;
    return Date.parse(date);
  });
