# Quickstart: check what search engines get

Needs `.env.test.local`. Everything runs against the test database. What must be there is in
[the contract](./contracts/pages-for-search-engines.md).

## By hand, locally

1. `npm run build:test`, then `npm run start:test`.
2. Open <http://localhost:3000>. The desktop looks as before. Turn scripts off in the developer tools and choose View source: the text of every
   visible project is there, and nothing of "Seed Hidden Project".
3. Open <http://localhost:3000/sitemap.xml>: one address, with the date of the last changed project. Hide and show a project in the admin panel:
   the date is new.
4. Choose Mac OS 8 and open <http://localhost:3000/nope>: an error window in that style. The button goes to the desktop. Try Enter and Space too.
5. Do the same in a few very different styles: Windows 1.0, Macintosh System 1, Amiga, Windows 8, macOS Big Sur.
6. Look at `features/search/linkPreview.jpg` at 300 px wide: the name and the profession are readable.

## Tests of what changed

These groups do not depend on each other and can run at the same time. The first needs nothing; the second needs the site of step 1.

```powershell
npx vitest run --browser.headless components/ProjectIndex components/NotFoundWindow features/search features/projects
```

```powershell
npx cypress run --spec "cypress/e2e/search.cy.ts,cypress/e2e/notFound.cy.ts"
```

`admin.cy.ts` changes the test database, so it runs after those, and not while the pipeline is running.

```powershell
npx cypress run --spec "cypress/e2e/admin.cy.ts"
```

## At the end of the spec, once

`npm run lint`, `npm run typecheck`, `npm run format:check`, all Vitest tests, the build, all end-to-end tests, and Lighthouse compared as in
[research R9](./research.md). The test files that only read can run at the same time. Sabotage results go in `verification.md`.

## After the release, on the live site

1. Check the page with [Google's Rich Results Test](https://search.google.com/test/rich-results) and the
   [Schema Markup Validator](https://validator.schema.org/): no errors.
2. Check the preview with [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/) and by sending the address to yourself.
3. Visit the site once and look at the statistics in Vercel: the visit is there, for `/`. In the developer tools there is no cookie for statistics.
4. Take the address of a preview version from Vercel and run `curl.exe -sI <address>`: it says `x-robots-tag: noindex`, or it asks to sign in. Either
   way it is not listed next to the real site.
5. Follow `docs/search-engines.md`: Search Console, then Bing. Write down the date.
6. Four weeks later: is the home page listed, and is the list of pages read without errors (SC-007)?
