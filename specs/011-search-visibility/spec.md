# Feature Specification: Better Visibility in Search Engines

**Feature Branch**: `011-search-visibility`

**Created**: 2026-12-24

**Status**: Draft, ready for the plan

**Input**: User description: "Can you help me make the SEO better for my website, and also help with search engine awareness? I think Google Analytics?"

**Answers of the maintainer (2026-12-24)**: all text of the projects goes on the home page, without an address per project; the present cookie-free visitor counter stays, and Google Analytics is not added.

**Related items**: R-4 in `docs/backlog.md` (visitor statistics in the admin panel), #16 (real About Me text). Neither is done by this spec.

## Why

The portfolio should be found by people who search for Guus van Meel or for one of the projects, and the maintainer should be able to see whether that works. The site was checked on 2026-12-24, in the code and live.

**What is already good**: a title, a description, a list of pages for search engines (sitemap), rules for search engines, a verification file of Google Search Console, and a cookie-free visitor counter of the hosting company.

**What is missing or wrong**:

1. Search engines can only read the names of the projects ("Next Episode.exe"). The descriptions, the techniques and the pictures only appear after opening a window.
2. The picture for shared links is a square photo of 400 × 400 px, but the site says it is 1200 × 630 px.
3. The login page and the "not found" page tell search engines that they may be listed, that they are the home page, and carry its title and description.
4. The list of pages says that the site changed just now, at every visit. Search engines learn to ignore such a date.
5. Nothing tells search engines in their own format who the site is about, or which profiles belong to that person.

**Two different Google services**: Google **Search Console** shows how the site does in the search results: which words people typed, how often the site was shown and how often it was chosen. Google **Analytics** shows what visitors do once they are on the site. For being found, Search Console is the one that matters. Neither makes the site rank higher by itself.

## Clarifications

### Session 2026-12-24

- Q: Does every project get its own address, or does all text go on the home page? → A: All text goes on the home page. The site stays one page, so a search engine can show only that page, also for a search on a project.
- Q: Keep the present visitor counter, or use Google Analytics? → A: Keep the present counter. It uses no cookies, so no question for permission is needed.
- Q: How do search results and link previews describe the maintainer? → A: As "Software Developer", the present words, with the techniques in the description.
- Q: Which public profiles may the site tell search engines are the maintainer's? → A: GitHub and LinkedIn. The maintainer still has to give the address of the LinkedIn profile.
- Q: What does the picture for shared links show? → A: The Windows XP desktop with one window, with the name and the profession in large letters. No photo.
- Q: What do visitors see at an address that does not exist? → A: An error window in the style that the visitor chose, with a button to the desktop.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Somebody finds a project through a search engine (Priority: P1)

A recruiter or developer searches for the name of the maintainer together with a technique or a project. The search engine knows what every visible project is about, because its text is on the home page without opening a window.

**Why this priority**: Without readable text there is nothing to be found with. All other parts build on this.

**Independent Test**: Request the home page without running its scripts, and check that the text of every visible project is in the answer.

**Acceptance Scenarios**:

1. **Given** a visible project, **When** a search engine reads the home page without running scripts, **Then** it finds the title, the description and the techniques of the newest version of that project.
2. **Given** a hidden project, **When** a search engine reads the site, **Then** it finds nothing of that project, not even its title.
3. **Given** the maintainer changes a project in the admin panel, **When** the site is read again, **Then** the new text is there without a new release.
4. **Given** a visitor with a mouse, **When** the site opens, **Then** the desktop looks and works exactly as before.
5. **Given** a visitor with a screen reader, **When** they go through the headings, **Then** every project has its own heading, so they can skip from one to the next.

---

### User Story 2 - The maintainer sees how the site does in search engines (Priority: P1)

The maintainer opens Google Search Console and sees whether the home page is listed, on which searches the site was shown and what is wrong.

**Why this priority**: This is the "search engine awareness" that was asked for. Without it nobody knows whether the other parts help.

**Independent Test**: Follow the guide from start to end, and check that Search Console accepts the site and its list of pages.

**Acceptance Scenarios**:

1. **Given** the guide in the project, **When** the maintainer follows it, **Then** the site is verified, its list of pages is handed in, and the home page is offered for listing.
2. **Given** the list of pages, **When** a search engine reads it, **Then** it has the home page and no others, with the date of the last real change.
3. **Given** a new visible project, **When** it is saved, **Then** its text is on the home page and the date in the list of pages is new, without any work of the maintainer.

---

### User Story 3 - A shared link looks good (Priority: P2)

Somebody shares the portfolio on LinkedIn, WhatsApp or Discord. The message shows a wide picture, a title and a description that fit what was shared.

**Why this priority**: Much of the traffic to a portfolio comes from shared links, but the site can be found without it.

**Independent Test**: Check the picture, title and description of the home page with a link preview tool.

**Acceptance Scenarios**:

1. **Given** the address of the home page, **When** it is shared, **Then** the preview shows the Windows XP desktop with the name and the profession in a window, with nothing stretched or cut off.
2. **Given** that preview, **When** somebody reads it, **Then** the title and description say who the portfolio is of and what that person does.

---

### User Story 4 - The maintainer sees how many people visit (Priority: P2)

The maintainer sees how many visitors there were and from which sites or search engines they came.

**Why this priority**: The counter already runs. This story only makes sure that it counts the right visits and that the maintainer knows where to look.

**Independent Test**: Visit the live site once and check that the visit appears in the statistics.

**Acceptance Scenarios**:

1. **Given** a visit to the home page of the live site, **When** the maintainer opens the statistics, **Then** the visit is counted, with the site it came from when that is known.
2. **Given** the maintainer works in the admin panel, or the automatic tests run, **When** the statistics are opened, **Then** none of that is counted.
3. **Given** any visitor, **When** they use the site, **Then** nothing is stored on their computer for statistics, and no question for permission is shown.

---

### User Story 5 - Private pages stay out of the search results (Priority: P3)

Pages that are not meant for visitors do not appear in the search results, and do not pretend to be the home page.

**Why this priority**: It does little harm now, but it confuses search engines and is quick to correct.

**Independent Test**: Read what the login, admin and "not found" pages tell search engines.

**Acceptance Scenarios**:

1. **Given** the login page, the admin panel or an address that does not exist, **When** a search engine reads it, **Then** it is told not to list the page, and the page does not name the home page as its real address.
2. **Given** an address that does not exist, **When** a visitor opens it, **Then** an error window in the visitor's style says that it was not found, and its button leads to the desktop.

### Edge Cases

- **Database not reachable**: the home page still works, without projects. The list of pages still works too, and gives no date instead of a wrong one.
- **Project without a description**: its title and techniques are still there, without an empty part.
- **No visible projects**: there is no empty heading for projects.
- **Two projects with the same title**: both are there, each with its own text.
- **Text with special signs**: a title or description with signs such as `<`, `&` or quotes is shown as text and cannot break the page.
- **Project with several versions**: only the text of the newest version is on the home page without opening a window.
- **Project becomes hidden**: its text is gone from the home page at once. Search engines may show it for some time after that.
- **Test and preview versions of the site**: these must not be listed next to the real site.
- **Unknown address below the admin panel** (`/admin/something`): a visitor who is not signed in goes to the login page, as for every address there. That does not tell anybody which addresses exist.
- **Another address for the site later**: only one setting has to change.

## Requirements _(mandatory)_

### Functional Requirements

**Readable content**

- **FR-001**: The title, the description and the techniques of the newest version of every visible project MUST be readable on the home page without running scripts.
- **FR-002**: This text MUST be the same as what a visitor sees in the window of the project. Nothing may be shown to search engines that visitors cannot get to see.
- **FR-003**: Nothing of a hidden project may be readable, in any page, preview or list.
- **FR-004**: The home page MUST have one main heading, and below it a heading for every visible project.
- **FR-005**: The readable text MUST NOT add stops for the keyboard, and MUST NOT be visible on the desktop outside the windows.

**Pages**

- **FR-006**: The home page MUST be the only page that may be found. Projects MUST NOT get an address of their own in this spec.
- **FR-007**: The home page MUST have a title and a description that name the maintainer and the profession "Software Developer". The description MUST also name the main techniques. The page MUST name its own address as the real one. Every other page MUST have a title of its own. The login page and the admin panel MUST also have a description and an address of their own, never those of the home page.
- **FR-008**: An address that does not exist, also one that only starts with the same letters as the admin panel (`/administrator`), MUST be answered as "not found", also for search engines. Visitors MUST see one error window in the style they chose, or in the default style when they chose none, on the background of that style. It says that the page was not found and has a button to the desktop that works with mouse and keyboard. This MUST work in every style, and no component may ask for the name of a style.

**Search engines**

- **FR-009**: The list of pages MUST hold only the home page, with the date on which a visible project was last changed. Without a known date it MUST give none.
- **FR-010**: The login page, the admin panel and "not found" pages MUST tell search engines not to list them, in a way that search engines are allowed to read.
- **FR-011**: The site MUST tell search engines in their standard format who it is about: the name, the profession "Software Developer" and the public profiles on GitHub and LinkedIn. The address of each profile MUST come from the maintainer and be one setting; a profile without a known address MUST be left out. It MUST NOT hold an e-mail address, a phone number or a home address.
- **FR-012**: The verification of Google Search Console MUST keep working.
- **FR-013**: The project MUST have a short guide for the steps that only the maintainer can do: checking the verification, handing in the list of pages, asking for the home page to be listed, reading the most important report, and doing the same for Bing.

**Shared links**

- **FR-014**: The home page MUST have a preview with a title, a description and a picture of 1200 × 630 px that really has that size. The picture MUST show the desktop in the Windows XP style, the default style of the site, with one window that holds the name of the maintainer and "Software Developer", and no photo. Both texts MUST be readable when the picture is shown 300 px wide. The picture is the same for every visitor, whatever style they chose.

**Visitor statistics**

- **FR-015**: Visits to the home page MUST be counted with the present cookie-free counter. Google Analytics MUST NOT be added. The guide of FR-013 MUST say where the maintainer can see the numbers.
- **FR-016**: Visits to the login page and the admin panel, and visits by automatic tests, MUST NOT be counted.
- **FR-017**: The statistics MUST NOT store anything on the computer of a visitor or follow visitors across sites, so that no question for permission is needed.

**Quality**

- **FR-018**: The desktop MUST look and behave as before for visitors who open the home page, in every style.
- **FR-019**: All new texts MUST be in the central text file, and the address of the site MUST stay one setting.
- **FR-020**: Component tests MUST cover the new logic: the readable text per project, projects with missing parts, special signs, leaving out hidden projects, and the date in the list of pages.
- **FR-021**: End-to-end tests MUST cover: the text of visible projects without scripts; that a hidden project is nowhere; the title, description, address and preview of the home page; the list of pages; what private and "not found" pages tell search engines; the error window in every style and its button to the desktop, with mouse and keyboard; that the preview picture has the stated size; and that nothing is stored for statistics.
- **FR-022**: Every new or changed end-to-end test MUST be sabotaged locally to prove that it fails for the intended reason, and this MUST be logged in the verification notes of this spec.
- **FR-023**: No Lighthouse score may be lower than before this spec, on every measured page. Only scores from the same place are compared, each the median of three runs: local with local, and the pipeline with the last green pipeline run on `Development` before this spec. Performance may be at most 2 points lower, because it differs that much between equal runs.
- **FR-024**: When the spec is done, `docs/backlog.md` and `README.md` MUST be up to date.

### Key Entities

- **Home page**: the only page that may be found. Has an address, a title, a description, a preview, the readable text of the projects and a date of its last change.
- **Private page**: the login page and the admin panel. Is never listed or counted.
- **Project**: an existing entity, not changed. Its newest version gives the text, and whether it is visible decides if that text is on the home page.
- **Visit**: one view of the home page, with the site it came from. Holds nothing that points to a person.

## Success Criteria _(mandatory)_

### Measurable Outcomes

**At the release**

- **SC-001**: The title, description and techniques of 100% of the visible projects can be read without running scripts. Before this spec only the titles could.
- **SC-002**: 0 texts or titles of hidden projects can be found on the public site.
- **SC-003**: The preview picture of the home page has exactly the stated size, and 0 other pages use the title or the address of the home page.
- **SC-004**: 0 private pages tell search engines that they may be listed.
- **SC-005**: The maintainer can finish the guide for Search Console in 15 minutes.
- **SC-006**: The SEO score of the home page is at least 95 of 100.

**After the release, checked by the maintainer; these depend on Google and do not hold up the spec**

- **SC-007**: Within 4 weeks Search Console reports the home page as listed and has read the list of pages without errors.
- **SC-008**: Within 8 weeks a search for "Guus van Meel portfolio" shows the site on the first page of Google.

## Assumptions

- "Search engine awareness" means knowing how the site does in search engines, and making the site known to them.
- The verification file of Google was put in the project by the maintainer, who has the Google account that belongs to it.
- The site keeps its present free address. An own domain name is easier to remember and trust, and keeps its place in the search results when the hosting changes. It costs money every year, so buying one is a choice of the maintainer. The best moment is before the site is handed in to Search Console.
- One page can rank for the name of the maintainer, but less well for a single project than a page of its own would. The maintainer accepts this for a smaller spec; addresses per project can be added later on top of it.
- The statistics are read on the site of the service that collects them. Showing them in the admin panel stays R-4.
- The "not found" page needs only the background and the error window: no projects, no bar and no other windows. So it also works when the database cannot be reached.
- Texts are in English only, as the constitution says.
- As the constitution says, only the desktop is covered. Mobile is not part of this spec.

## Dependencies

- The Google account of the maintainer, for the steps in the guide.
- The address of the LinkedIn profile, from the maintainer, before the release. Not given yet on 2026-12-24.
- The projects as they are since spec 008. No change of the database is expected.
- #16: "About me" still shows a placeholder. A real text there would help to be found by name, and can be added later without changing this spec.

## Out of Scope

- An address, a search result or a link preview per project.
- Google Analytics, or any other statistics with cookies.
- Buying or connecting an own domain name.
- Advertisements, and paid tools for search engines.
- Statistics in the admin panel (R-4), and counting which apps and styles visitors open.
- Writing the real About Me text (#16), or new texts for projects.
- Showing links to the profiles on the desktop (#16).
- A Dutch version of the site.
- A promise of a certain place in the search results; nobody can give that.
