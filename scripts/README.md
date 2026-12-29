[← Back to the main README](../README.md)

# `scripts/` — build-time scripts

> **What happens here:** `npm run build` checks the content, makes the CV, then writes the pages.

Three Node scripts that run automatically as part of `npm run build`. They never run in the visitor's browser.

| Script | Runs | Purpose |
|---|---|---|
| `validate-content.mjs` | **before** the build (`prebuild`) and with `npm run check:content` | Stops the build if any content file is broken |
| `build-cv.mjs` | **after** the build (`postbuild`), before prerender | Generates the CV PDF from the content (see below). `npm run dev` also uses it, when someone opens the CV |
| `prerender.mjs` | **after** the build (`postbuild`) | Writes one finished HTML file per page, plus the 404, sitemap and llms.txt |

---

## `validate-content.mjs` — content safety net

Reads every JSON file in `src/content/` and prints friendly errors. If there is any error the build stops, so a
mistake can never reach the live site.

What it checks:

| Area | Rule |
|---|---|
| All files | Valid JSON |
| Required text | Fields like `name`, `role`, `tagline`, `email`, `location`, `careerStart`, role titles, companies, periods, community names must be non-empty text |
| Lists | Required lists (roles, highlights, socials, education, certifications…) must have at least one item |
| Links | Must start with `https://`, `/` or `mailto:` (so `javascript:`, `http://` or `//evil.com` are rejected); menu and stat links inside the site must go to a page in `src/lib/registry.js` or a file in `public/` |
| Pages | Every page in `PAGES` (`src/lib/registry.js`) needs its own title and description in `site.json` → `seo.pages`, and no two may be the same |
| Duplicates | The same job, project, skill, community, certification, testimonial, menu link… may not be listed twice |
| Dates | `careerStart` like `2018-02-09`; job periods like `Jan 2022 – Jan 2026` or `Jul 2026 – Present`, not ending before they start and not in the future; `careerStart` not later than the first job; jobs listed newest first; achievement periods must contain a year, and `years` must match `period` |
| Current job | Only one role may end in "Present" (it drives `{role}` and `{company}`) |
| Results | Each `impact` entry needs a value and label. Its number must reach the CV once: in a `cv` sentence or in `highlights`, not both |
| CV sentences | `impact[].cv` must give the same number as `value`, and no other number or name than the site shows for that job |
| Projects | `category` must be one of `categories`; `shows` must be text if present; a link is required unless the project has a `client` (client work has no public link); `cv` must be `true` or `false`; the old `points` field is refused |
| Case studies | `title`, `company`, `year` and `problem` are required; `company` must be the start of a company name in `experience.json`, and the result must be a number from that job; `scene` must be one the site can draw (`SCENE_NAMES` in `src/lib/registry.js`) and needs `before` and `after`; the old `art` field is refused |
| Project covers | `cover` must be a drawn cover (`COVER_NAMES` in `src/lib/registry.js`) or empty for a generated pattern |
| Portraits | Each of `photo`, `aboutPhoto`, `contactPhoto` needs a 960 px copy named `…-960.webp` |
| seo.json | `siteUrl` is an https address, `shareImage` exists, `timeZone` and `country` are valid |
| Lengths (warning only) | Page titles over 60 and descriptions over 155 characters |
| Testimonials | `highlight` must be copied word for word from `quote` |
| Skills | Each skill item needs a `name` and a `use` line; each `softSkills` item and `journey` item also needs an `icon` from `Icon.jsx` |
| Images | Any `logo`, `cover`, `image` or `photo…` value that looks like a path must be `/images/...` **and** the file must exist in `public/` (bare names like a project cover style `"fraud"` are allowed) |
| Icons | `icon` values must be names the `Icon` component knows (`ICON_NAMES` in `src/lib/registry.js`; in `npm run dev` the Icon component warns if the two differ) |
| Placeholders | Any `{word}` in any text must be a known placeholder (`PLACEHOLDERS` in `src/lib/derive.js`): `years`, `role`, `company`, `companies`, `certifications`, `certCount`, `communities`. They are allowed only in the fields the site fills in (the `FILLED` list in the script) |
| CV file | `site.json` → `cv` must be a `.pdf` path, or empty to hide the button |

Testing a deliberately broken copy: set `CONTENT_DIR=/path/to/copy/of/content` and run the script; the real files
are not touched.

---

## `prerender.mjs` — finished pages for visitors, search engines and link previews

The site is a React app, but many crawlers and LinkedIn/WhatsApp previews don't run JavaScript. After
`vite build --manifest`, this script compiles the app for Node (`src/entry-server.jsx`), turns every route listed in
`site.json` → `seo.pages` into HTML, and puts it into the built `dist/index.html` template:

```
dist/index.html, dist/about/index.html, dist/experience/index.html, dist/projects/index.html,
dist/beyond/index.html, dist/credentials/index.html, dist/contact/index.html, dist/404.html
```

For each page it fills in:

- the **full page content** inside `<div id="root">`, with a `data-stamp` that says what the page shows
  (`src/lib/pageStamp.js`). In the browser, `src/main.jsx` attaches React to this HTML ("hydration") when the stamp still
  matches, and otherwise draws the page afresh, for example when the years of experience have gone up since the build.
- `<title>` and meta description (placeholders like `{role}` are filled from content)
- canonical URL, `og:url`, `og:title`, `og:description`, `og:image:alt`, Twitter title/description
- a **preload** for that page's portrait only (Home, About, Contact) and for the fonts of the first screen
- links to that page's own stylesheet and code files, looked up in the build manifest (`dist/.vite/manifest.json`)
- **JSON-LD** structured data: `Person` (name, honorific "Er.", alternate name, job title, employer, Ahmedabad
  address, services offered, education, certifications, award, communities, skills, profiles), `WebSite`, and a
  `ProfilePage`/`WebPage` for the route. `<` is escaped so content can't break out of the script tag.
- a small `<noscript>` style block, so without JavaScript the phone menu is a plain list of links and buttons that can't
  work are hidden
- Search Console / Bing verification `<meta>` tags, only if `seo.googleVerification` / `seo.bingVerification` are set

The build stops if a page's HTML contains an inline script (the Content-Security-Policy would block it) or the email
address. The manifest and the Node version of the app are deleted at the end; they are not published.

**Adding a page:** add it to `PAGES` in `src/lib/registry.js` and to `site.json` → `seo.pages`.

It also writes:

- **`404.html`** — marked `noindex`, without canonical or `og:url`
- **`sitemap.xml`** — every page, plus the CV PDF if it exists. `<lastmod>` is the date of the last commit that changed that page's own files (left out in a shallow clone). It also writes an `index.md` Markdown copy of every page, which `.htaccess` serves when a request asks for `text/markdown`.
- **`llms.txt`** — a short summary for AI assistants: description, a **Facts** block (current role and company,
  location and work modes, availability, years of experience, certifications, CV link, contact page), all pages with
  descriptions, and profile links

The site address comes from `src/content/seo.json` → `siteUrl` (also used by `index.html`, `usePageTitle` and the CV). It also writes **`robots.txt`**. Shared helpers (`esc`, `readableList`, content loading, the build date) are in `scripts/lib/shared.mjs`.

**Build date:** `vite build` picks one date (today in `seo.json` → `timeZone`, or `BUILD_DATE=YYYY-MM-DD`) and saves it in `dist/.vite/build-date.txt`; `build-cv.mjs` and `prerender.mjs` use the same date, so `{years}` and job durations agree everywhere. The `data-stamp` no longer contains dates.

---

## `build-cv.mjs` — the CV, generated from the content

1. Reads `site.json`, `about.json`, `experience.json`, `projects.json`, `beyond.json` and `credentials.json`
   plus the CV wording in `cv.json`, and fills placeholders with the same `makeFill()` the website uses.
2. Builds an HTML page in the resume design (fonts from `node_modules/@fontsource/charis-sil`).
3. Prints it to PDF with headless Chrome (`CHROME_PATH`, or the usual Chrome/Chromium locations on macOS, Linux
   and Windows). If Chrome can't be found (Hostinger's own build has none), the copy in `public/cv/` is published instead; the build stops only if there is no copy either. Run `npm run build:cv:copy` after content changes and commit the result.
4. Sets Title, Author, Subject and Keywords with `pdf-lib` and writes `dist/<site.cv>`, or the file given with
   `--out=<file>`. It warns if the CV is longer than two pages.

`CONTENT_DIR` works here too, for testing with a copy of the content.

Rules it applies: Microsoft certifications are written "Microsoft Certified: …" and Salesforce ones "Salesforce
Certified …"; text in the first person is rewritten without "I", "my" and "our" (with a warning if some is left); the
summary is put together from sentences on the site; result lines come from `impact[].cv`; the Projects section holds the
`projects.json` items with `"cv": true`, in the words of their `summary` and `tags`; the email address is printed as plain
text on purpose.

The site's Download CV button shows whenever `site.json` → `cv` is set (`vite.config.js` defines `__HAS_CV__`).
In `npm run dev`, `vite.config.js` runs this script when the CV is opened and keeps the PDF in memory until the content
changes; nothing is written to the project.
The sitemap and llms.txt list the CV because `prerender.mjs` runs after the CV is built.
