# Contract: What the Site Gives to Search Engines and Link Previews

What a reader without scripts gets. The end-to-end tests check exactly this.

## `GET /`

- Status 200.
- In the head: `title`, `description`, `robots` = `index, follow`, one `canonical` with the address of the site, and
  `og:title`, `og:description` (equal to those of the page), `og:url`, `og:site_name`, `og:type` = `website`, `og:image` with
  `og:image:width` = 1200, `og:image:height` = 630 and `og:image:alt`, and `twitter:card` = `summary_large_image`.
- The file behind `og:image` really is 1200 × 630 px and at most 300 KB.
- In the body, visible to screen readers only:

  ```html
  <section data-cy="project-index">
    <h1>Guus van Meel - Software Developer Portfolio</h1>
    <!-- the present introduction -->
    <article>
      <h2>{title}</h2>
      <p>{description}</p>
      <p>{label for techniques}</p>
      <ul>
        <li>{technique}</li>
      </ul>
    </article>
  </section>
  ```

- No `a`, `button` or other stop for the keyboard inside it.
- Nothing of a hidden project anywhere in the answer, also not in the data for the scripts.
- One `<script type="application/ld+json">`:

  ```json
  {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "name": "GuusOS Portfolio", "url": "{site}" },
      {
        "@type": "ProfilePage",
        "url": "{site}",
        "mainEntity": {
          "@type": "Person",
          "name": "Guus van Meel",
          "jobTitle": "Software Developer",
          "url": "{site}",
          "sameAs": ["{each public profile}"]
        }
      }
    ]
  }
  ```

## `GET /login`, `GET /admin` (signed in), `GET /{unknown}`

- Status 200, 200 and 404. Signed out, `/admin` and everything below `/admin/` lead to `/login`. `/administrator` is an unknown address.
- `robots` holds `noindex`. A title of its own. No `og:` tags, and nothing of the home page.
- `/login` and `/admin` have a `description` and a `canonical` of their own; the `canonical` names the page itself. An unknown
  address has neither.

## `GET /{unknown}` in the browser

- The background of the visitor's style with one window: title bar, heading (`h1`), one sentence, one button.
- `data-cy`: `not-found` with `data-theme`, and `not-found-home` for the button.
- The button goes to `/` by mouse, Enter and Space. No minimize or close button, no bar, no icons.

## `GET /robots.txt`

```text
User-Agent: *
Allow: /

Sitemap: {site}/sitemap.xml
```

## `GET /sitemap.xml`

- One `url`: the address of the site. `lastmod` is the latest change of a visible project, and is left out when unknown.
- Made for every request.

## `GET /google7e46ed0fe9cbb66c.html`

- Unchanged. Google checks it again from time to time; removing it ends the access to Search Console.

## Visitor counter

- The only address that a page hands to the counter is `/`, also after going on to login in the same tab.
- A first visit stores no cookie and nothing in the storage of the browser. Choosing a style stores only `theme`.
