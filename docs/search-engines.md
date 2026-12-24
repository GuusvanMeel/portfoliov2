# Search engines and visitor statistics

The steps that only you can do, because they need your accounts. Steps 1 to 4 take about 15 minutes, once. Do them after the release to
`master`, because Google looks at the live site.

- **Google Search Console** shows how the site does in Google: on which searches it was shown and how often it was chosen.
- **Vercel Analytics** shows how many people visit the site and where they came from. It is already on.
- **Google Analytics** is not used. It would need a question for permission, and it does not help the site to be found.

None of these makes the site rank higher by itself, and nobody can promise a place in the results.

## Before you start: an own domain?

The site is at <https://portfoliov2-brown-theta.vercel.app>. If you want an own domain name, arrange it first: a new address starts from
nothing in the search results. Afterwards change `siteUrl` in `config/site.ts`, release, and add the new address to Search Console.

## 1. Check that Google knows you are the owner

1. Open [Google Search Console](https://search.google.com/search-console) with the Google account that you used before.
2. Choose the site at the top left. When it is not there: **Add property**, **URL prefix**, and the address above. Google finds the file
   `google7e46ed0fe9cbb66c.html` by itself when it belongs to this account. With another account you get another file; put it next to this one in
   `public/` and release.

**Never remove `public/google7e46ed0fe9cbb66c.html`.** Google keeps checking it, and without it you lose access.

## 2. Hand in the list of pages

1. In the menu choose **Sitemaps**.
2. Fill in `sitemap.xml` under **Add a new sitemap** and press **Submit**.
3. The status becomes **Success**. "Couldn't fetch" right after handing in often goes away by itself: look again the next day.

You do this once. The date in the list changes by itself when you change a project.

## 3. Ask Google to list the home page

1. Paste the address of the site in the bar at the top (**Inspect any URL**) and press Enter.
2. Press **Request indexing**. There is a daily limit, and asking twice does not make it faster.

It can take from a few days to a few weeks. After a large change you can ask again.

## 4. The same for Bing

Open [Bing Webmaster Tools](https://www.bing.com/webmasters) and sign in. It offers to import your sites from Google Search Console, which
takes over the ownership and the list of pages. The names of the buttons may differ; without the import, add the address by hand and hand in
the same `sitemap.xml`. Other search engines use the results of Bing too.

## 5. After four weeks: how is it going?

In Search Console:

- **Pages** (under Indexing): the home page should be listed. Login and other private pages may be under "Excluded by 'noindex' tag". That is
  on purpose.
- **Performance**: choose the last three months.

  | Word             | Meaning                                             |
  | ---------------- | --------------------------------------------------- |
  | Impressions      | How often the site was in the results               |
  | Clicks           | How often somebody chose it                         |
  | CTR              | Clicks divided by impressions                       |
  | Average position | The place in the results; 1 is the first            |
  | Queries          | The words people typed. This is the most useful one |

- Shown often but never chosen: improve `title` and `description` in `content/en.ts`.
- Not shown on a word you expect: use that word in the description of the project, in the admin panel. Google reads exactly that text.

## Visitor statistics

Open the project on [Vercel](https://vercel.com/dashboard) and choose **Analytics**: visitors, page views, and **Referrers**, the sites and
search engines they came from.

- Counted: visits to the home page of the live site, also your own.
- Not counted: login, the admin panel, "not found" pages and the automatic tests.
- It uses no cookies and does not follow people to other sites, so the site needs no question for permission.

## A shared link shows an old picture or text

LinkedIn keeps a copy of a preview. Open the [Post Inspector](https://www.linkedin.com/post-inspector/), fill in the address and check what it
shows. New posts get the new preview; posts that exist keep the old one.

## For the developer: a new page

Pages are not listed by search engines unless they say so, because `app/layout.tsx` closes them. A page that may be found needs in its own
`metadata`: `robots: { index: true, follow: true }`, a `title`, a `description`, `alternates.canonical` and `openGraph`, as in `app/page.tsx`, and a
line in `app/sitemap.ts`. A private page needs a `title`, a `description` and a `canonical` of its own, as in `app/login/layout.tsx`.
