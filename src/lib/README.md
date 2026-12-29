[← Back to the main README](../../README.md)

# `src/lib/` — content loading and automatic facts

> **What happens here:** JSON is loaded and facts such as years of experience are worked out.

| File | Role |
|---|---|
| `content.js` | The single place the app reads content from. Imports every JSON file in `src/content/` and exports them plus helpers. |
| `derive.js` | Pure functions that work out facts from the content. Used by the browser (via `content.js`) **and** by the build (`scripts/prerender.mjs`, `scripts/build-cv.mjs`), so the website, the SEO files and the CV always agree. |
| `email.js` | Decodes the email address on click (see below). |
| `pageStamp.js` | Says what a prerendered page shows (see below). |
| `registry.js` | Plain lists the app, the build scripts and the content check share: `PAGES` (address and page file), `ICON_NAMES`, `SCENE_NAMES`, `COVER_NAMES`, `ART_NAMES` (empty). Add a page or a drawn picture here. |
| `track.js` | `track(event)` and `trackName(url)`: click events for analytics later; nothing is sent (see README → Analytics). |

## `content.js` exports

| Export | What it is |
|---|---|
| `site`, `about`, `experience`, `projects`, `beyond`, `credentials`, `navigation` | The JSON files |
| `fill(text)` | Replaces placeholders like `{years}`, `{role}`, `{company}` in a text. A page must call it for each field; the fields that are filled are listed in `FILLED` in `scripts/validate-content.mjs` |
| `siteRole` | The hero job title (`site.role`, or the current role when it is `"auto:role"`) |
| `currentCompany` | Current company, short form, e.g. "Aegis Soft Tech" |
| `statValue(value)` | Turns `"auto:years"` into "8+" and `"auto:certifications"` into the count |
| `portraitSrcSet(full, small)`, `PORTRAIT_SIZES` | Responsive image helpers for the portraits (640, 960 and 1199 px) |
| `isExternal(url)` | `true` for `https:` and `mailto:` links |
| `buildDate`, `buildYear` | The day of the build: use these, never `new Date()`, for anything shown on a page (years, durations, © year) |
| `SITE_URL` | The site address from `seo.json` |
| `plainName` | "Devanshu Tayal" without "Er.", for labels |
| `seo` | `seo.json` |

## `derive.js` functions

| Function | What it does |
|---|---|
| `yearsSince(date, now)` | Whole years since a `YYYY-MM-DD` date, using the visitor's local calendar (no off-by-one-day bug from time zones) |
| `currentRole(experience)` | The role whose period ends in "Present", otherwise the one that ended last |
| `shortCompany(name)` (internal) | Drops "Pvt. Ltd.", "Ltd.", "Inc.", "LLC", "LLP" |
| `certificationList(credentials)` (internal) | "A, B and C" from certifications marked `headline: true` (or all) |
| `makeFill({ site, experience, credentials, beyond })` | Builds the `fill()` function with all placeholder values |
| `resolveRole(site, experience)` | Handles `"auto:role"` |
| `monthIndex`, `monthOfDate`, `dateFromISO` | Month and date helpers |
| `metaDescription(text)` | Cuts a description to 155 characters at a word |
| `splitHonorific(name)` | "Er. Devanshu Tayal" → `{ prefix: "Er.", name: "Devanshu Tayal" }` |
| `slug(text)` / `caseId(title)` | "Aegis Soft Tech" → "aegis-soft-tech" |
| `readableList(items)` | "A, B and C" |
| `officialCertName(cert)` | The official name for the CV and llms.txt: "Microsoft Certified: …", "Salesforce Certified …" |

**The placeholders are listed in `PLACEHOLDERS` in `derive.js`.** The content validator imports that list, so adding a
new placeholder means adding it there and to `makeFill`'s `values` object.

## `email.js`

`getEmail()` returns the email address; it is called only when someone clicks **Email me**. The build (`vite.config.js`) removes `email` from the bundled `site.json` and passes it in reversed and base64-encoded, so the address is not in the page or in the JavaScript as plain text. It is still plain text in `site.json` (public on GitHub), the CV prints it on purpose, and `prerender.mjs` adds it to the structured data for AI agents.

## `pageStamp.js`

`pageStamp(pathname, search)` describes what a page shows: the page and the filter (Projects). The build writes it on `<div id="root" data-stamp="…">`. In the browser, `main.jsx` reuses the prerendered HTML only if its own stamp is the same; otherwise React draws the page afresh. Dates are not in it: all date-based facts use `buildDate`, so the HTML and the code of one build always match and the page is never redrawn because the year or month changed.

- `webmcp.js`: registers a read-only `get_profile` tool for in-browser AI agents (WebMCP); does nothing where the browser has no such API.
