import { publicProfiles, siteUrl } from "../../config/site";
import { logIn } from "../support/admin";
import { answerOf, canonicalsOf, lastChange, readableProjects, tagsOf } from "../support/answers";
import { logFlowMetric } from "../support/logFlowMetric";
import { seedProjects } from "../support/testData";
import { openApp, windowOfType } from "../support/windows";

// What search engines, link previews and the visitor counter get. Only reads projects.

const { TAB } = Cypress.Keyboard.Keys;
const { hidden, ...visible } = seedProjects;
const visibleProjects = Object.values(visible);

const personName = "Guus van Meel";
const profession = "Software Developer";
const googleFile = "google7e46ed0fe9cbb66c.html";
const unknownPage = "/this-page-does-not-exist";

type CountedVisit = [string, { path?: string; route?: string }?];

/** What the page has handed to the counter. Its script only exists on the live site. */
const handedToCounter = (win: Window) =>
  ((win as unknown as { vaq?: ArrayLike<CountedVisit> }).vaq
    ? Array.from((win as unknown as { vaq: ArrayLike<CountedVisit> }).vaq)
    : []
  )
    .map((call) => Array.from(call) as CountedVisit)
    .filter(([kind]) => kind === "pageview")
    .map(([, visit]) => visit?.path);

describe("The home page for search engines", () => {
  it("gives the text of every visible project without scripts, and nothing of a hidden one", () => {
    const start = performance.now();

    answerOf("/").then(({ status, html, page }) => {
      expect(status).to.eq(200);
      expect(readableProjects(page)).to.have.deep.members(
        visibleProjects.map(({ title, description, tags }) => ({ title, description, tags })),
      );

      const [older] = hidden.older_versions;
      const secrets = [
        hidden.title,
        hidden.description,
        ...hidden.tags,
        hidden.version_name,
        older.name,
        older.description,
        ...older.tags,
      ];
      expect(
        secrets.filter((secret) => html.includes(secret)),
        "of the hidden project",
      ).to.deep.eq([]);
    });
    logFlowMetric("Search: readable projects", start);
  });

  it("has one main heading and one heading per project", () => {
    answerOf("/").then(({ page }) => {
      const headings = [...page.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
        ({ tagName }) => tagName,
      );
      expect(headings).to.deep.eq(["H1", ...visibleProjects.map(() => "H2")]);
    });
  });

  it("says the same as the window of the project", () => {
    const start = performance.now();
    const { title } = seedProjects.versions;

    cy.viewport(1280, 720);
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");
    cy.contains('[data-cy="desktop-icon"]', title).dblclick();
    windowOfType("projects")
      .should("be.visible")
      .then(([shown]) => {
        const [readable] = readableProjects(shown.ownerDocument).filter(
          (project) => project.title === title,
        );

        expect(readable, "readable text").not.to.eq(undefined);
        for (const text of [readable.title, readable.description, ...readable.tags]) {
          expect(shown.textContent, "window").to.include(text);
        }
      });
    logFlowMetric("Search: same text as the window", start);
  });

  it("does not show the text on the screen or stop the keyboard in it", () => {
    cy.viewport(1280, 720);
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");

    cy.get('[data-cy="project-index"]').then(([index]) => {
      const { width, height } = index.getBoundingClientRect();
      const { overflow, clipPath, position } = getComputedStyle(index);
      expect([width, height], "size").to.deep.eq([1, 1]);
      expect({ overflow, clipPath, position }).to.deep.eq({
        overflow: "hidden",
        clipPath: "inset(50%)",
        position: "absolute",
      });
    });

    // From the top of the page: the first stop must be past the text.
    cy.press(TAB);
    cy.focused().then(([first]) => {
      expect(first.closest('[data-cy="project-index"]'), "focus in the text").to.eq(null);
      expect(first.closest('[data-cy="desktop"]'), "focus on the desktop").not.to.eq(null);
    });
    cy.get('[data-cy="project-index"]')
      .find("a, button, input, select, textarea, iframe, [tabindex]")
      .should("not.exist");
  });

  it("has every tag for search results and link previews once", () => {
    answerOf("/").then(({ page }) => {
      const only = (name: string) => {
        const values = tagsOf(page, name);
        expect(values, name).to.have.length(1);
        expect(values[0], name).not.to.eq("");
        return values[0];
      };

      expect(page.title).to.include(personName).and.include(profession);
      expect(only("description").toLowerCase())
        .to.include(personName.toLowerCase())
        .and.include(profession.toLowerCase());
      expect(only("robots")).to.eq("index, follow");
      expect(canonicalsOf(page).map((address) => new URL(address).href)).to.deep.eq([
        new URL(siteUrl).href,
      ]);

      expect(only("og:title")).to.eq(page.title);
      expect(only("og:description")).to.eq(only("description"));
      expect(new URL(only("og:url")).href).to.eq(new URL(siteUrl).href);
      expect(only("og:type")).to.eq("website");
      expect(only("twitter:card")).to.eq("summary_large_image");
      only("og:site_name");
      expect(only("og:image:alt")).to.include(personName).and.include(profession);
    });
  });

  it("has a preview picture that really has the size it says", () => {
    answerOf("/").then(({ page }) => {
      const [address] = tagsOf(page, "og:image");
      const stated = ["width", "height"].map((side) => Number(tagsOf(page, `og:image:${side}`)[0]));
      expect(stated, "stated size").to.deep.eq([1200, 630]);
      expect(new URL(address).origin, "complete address").to.eq(new URL(siteUrl).origin);

      // The same file from the site that is being tested.
      const { pathname } = new URL(address);
      cy.request({ url: pathname, encoding: "binary" }).then(({ body, headers }) => {
        expect(headers["content-type"]).to.eq("image/jpeg");
        expect(body.length, "bytes").to.be.within(1, 300 * 1024);

        cy.wrap(
          createImageBitmap(Cypress.Blob.binaryStringToBlob(body, "image/jpeg")).then(
            ({ width, height }) => [width, height],
          ),
        ).should("deep.eq", stated);
      });
    });
  });

  it("says who the site is about", () => {
    answerOf("/").then(({ page }) => {
      const scripts = page.querySelectorAll('script[type="application/ld+json"]');
      expect(scripts, "scripts with information").to.have.length(1);

      const { "@graph": parts } = JSON.parse(scripts[0].textContent!);
      const profile = parts.find((part: { "@type": string }) => part["@type"] === "ProfilePage");
      expect(profile.mainEntity).to.deep.include({
        "@type": "Person",
        name: personName,
        jobTitle: profession,
        sameAs: publicProfiles,
      });
    });
  });
});

describe("The files for search engines", () => {
  it("list only the home page, with a date that stays the same", () => {
    cy.request("/sitemap.xml").then(({ body }) => {
      const addresses = [...body.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, address]) => address);
      expect(addresses).to.deep.eq([siteUrl]);
    });

    lastChange().then((first) => {
      expect(first, "date").to.be.within(Date.parse("2026-01-01"), Date.now() + 60_000);
      lastChange().should("eq", first);
    });
  });

  it("forbid nothing and name the list of pages", () => {
    cy.request("/robots.txt")
      .its("body")
      .should("not.match", /disallow/i)
      .and("match", /^Allow: \/$/m)
      .and("include", `Sitemap: ${siteUrl}/sitemap.xml`);
  });

  it("keep the proof of ownership for Google", () => {
    cy.request(`/${googleFile}`)
      .its("body")
      .should("eq", `google-site-verification: ${googleFile}`);
  });
});

describe("Pages that search engines may not list", () => {
  /** Closed, and with nothing that belongs to the home page. */
  const expectClosed = (page: Document, title: string) => {
    expect(tagsOf(page, "robots"), "robots").not.to.have.length(0);
    for (const value of tagsOf(page, "robots")) expect(value).to.include("noindex");
    expect(page.title).to.include(title);
    expect([...page.querySelectorAll('meta[property^="og:"]')], "preview tags").to.have.length(0);
    expect(page.querySelector('[data-cy="project-index"]'), "projects").to.eq(null);
  };

  it("say so themselves: login, the admin panel and an unknown address", () => {
    const start = performance.now();

    logIn();
    answerOf("/").then(({ page: home }) => {
      const pages = [
        { path: "/login", title: "Admin login" },
        { path: "/admin", title: "Admin – Projects" },
      ];
      for (const { path, title } of pages) {
        answerOf(path).then(({ status, page }) => {
          expect(status).to.eq(200);
          expectClosed(page, title);
          expect(canonicalsOf(page)).to.deep.eq([`${siteUrl}${path}`]);

          const [description, ...others] = tagsOf(page, "description");
          expect(others).to.have.length(0);
          expect(description, "description").to.be.a("string").and.not.to.eq("");
          expect(description).not.to.eq(tagsOf(home, "description")[0]);
        });
      }
    });

    answerOf(unknownPage).then(({ status, page }) => {
      expect(status).to.eq(404);
      expectClosed(page, "Page not found");
      expect(tagsOf(page, "description")).to.deep.eq([]);
      expect(canonicalsOf(page)).to.deep.eq([]);
    });
    logFlowMetric("Search: private pages", start);
  });

  it("still lead a signed-out visitor to login, but only for the admin panel", () => {
    cy.clearCookies();
    for (const path of ["/admin", "/admin/", "/admin/something"]) {
      cy.request({ url: path }).then(({ redirects }) => {
        expect(redirects?.at(-1), path).to.match(/^307: .+\/login$/);
      });
    }
    answerOf("/administrator").its("status").should("eq", 404);
  });
});

describe("The visitor counter", () => {
  it("counts a visit to the home page once, and nothing after going on to login", () => {
    const start = performance.now();

    cy.viewport(1280, 720);
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");
    cy.window().should((win) => expect(handedToCounter(win)).to.deep.eq(["/"]));

    // A mark that is lost when the page loads again, to be sure that it is the same visit.
    cy.window().then((win) => Object.assign(win, { sameVisit: true }));
    openApp("admin-login");
    cy.location("pathname").should("eq", "/login");
    cy.get('[name="email"]').should("be.visible");
    cy.window().should((win) => {
      expect(win).to.have.property("sameVisit", true);
      expect(handedToCounter(win)).to.deep.eq(["/"]);
    });
    logFlowMetric("Counter: one visit", start);
  });

  it("does not count login or an unknown address", () => {
    cy.visit("/login");
    cy.get('[name="email"]').should("be.visible");
    cy.window().should((win) => expect(handedToCounter(win)).to.deep.eq([]));

    cy.visit(unknownPage, { failOnStatusCode: false });
    cy.get('[data-cy="not-found"]').should("be.visible");
    cy.window().should((win) => expect(handedToCounter(win)).to.deep.eq([]));
  });

  it("stores nothing in the browser and asks for nothing of Google", () => {
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
    cy.visit("/");
    windowOfType("theme-switcher").should("be.visible");
    cy.window().should((win) => expect(handedToCounter(win)).to.deep.eq(["/"]));

    cy.getAllCookies().should("deep.eq", []);
    cy.window().then((win) => {
      expect(win.localStorage, "localStorage").to.have.length(0);
      expect(win.sessionStorage, "sessionStorage").to.have.length(0);

      const sources = [...win.document.scripts].map(({ src }) => src);
      const requests = win.performance.getEntriesByType("resource").map(({ name }) => name);
      expect(
        [...sources, ...requests].filter((address) => /google|gtag|doubleclick/i.test(address)),
        "requests to Google",
      ).to.deep.eq([]);
    });
  });
});
