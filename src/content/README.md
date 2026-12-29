[← Back to the main README](../../README.md)

# `src/content/` — all editable content

> **What happens here:** you type facts once, and the site, the CV and the AI files all read them.

Every word, number, date, link and image path on the website — and in the generated CV — comes from these nine JSON files. Edit them, push to
`main`, and the site updates. For a step-by-step guide written for non-developers, see
[../../CONTENT-GUIDE.md](../../CONTENT-GUIDE.md). This file is the field-by-field reference.

**Safety net:** `scripts/validate-content.mjs` checks these files before every build. If something is wrong, the
build stops, GitHub shows a red X with the exact file and field, and the live site keeps its previous version.
You can run the check yourself with `npm run check:content`.

**JSON tips:** keep the double quotes, separate items with commas (no comma after the last item), and save as UTF-8.

---

## Placeholders (automatic facts)

They are filled in only in these fields: `about.json` → `bio[]`, `softSkills.intro` and each soft skill's `use`, `journey.intro` and each journey item's `text`,
and `proof`; `experience.json` → `intro` and `impact[].cv`; `beyond.json` → `intro`; `site.json` → `seo.description` and the
titles and descriptions in `seo.pages`. Typed anywhere else, the build stops and says so.

| Placeholder | Becomes | Comes from |
|---|---|---|
| `{years}` | full years since `careerStart` (e.g. 8) | `site.json` → `careerStart` |
| `{role}` | current job title | the role in `experience.json` whose period ends in "Present" (or ended last) |
| `{company}` | current company, short form ("Aegis Soft Tech") | same role, with "Pvt. Ltd." etc. removed |
| `{companies}` | number of different companies | `experience.json` |
| `{certifications}` | readable list of certifications | `credentials.json` items with `"headline": true` (uses `short` if given) |
| `{certCount}` | number of certifications | `credentials.json` |
| `{communities}` | number of communities | `beyond.json` |

Unknown placeholders (e.g. a typo like `{rol}`) fail the build.

---

## `site.json` — identity, hero, stats, contact, SEO

| Field | Used for |
|---|---|
| `name` | "Er. Devanshu Tayal" — page titles, footer, structured data, llms.txt |
| `firstName`, `lastName` | The two lines of the big name in the Home hero |
| `role` | `"auto:role"` = always the current job title from `experience.json` |
| `tagline` | The text under the role in the Home hero |
| `statement` | The large sentence in the Home hero; its words light up one by one when the page opens |
| `email` | Used by "Email me" (on click); not visible on any page. Also in the structured data for AI agents and printed in the CV |
| `location` | "Ahmedabad, India" — structured data, llms.txt and the CV |
| `careerStart` | `YYYY-MM-DD`; drives `{years}` and the "Years of experience" stat |
| `photo`, `photoSmall`, `photoAlt` | Home portrait (full + 640 px phone version) and its description |
| `aboutPhoto…`, `contactPhoto…` | Same for About and Contact |
| `logo` | The DT logo |
| `cv` | Path to the CV PDF, e.g. `/cv/Devanshu-Tayal-CV.pdf`; empty string hides the button |
| `stats[]` | The one-line stats under the Home hero: `value` (a number like `"80+"`, or `"auto:years"` / `"auto:certifications"`), `label`, optional `url`, `icon` (`briefcase`, `users`, `workflow`, `github`, `chart`, `award`, `mic`, `pen`, `linkedin`, `mail`, `download`, `copy`, `check`, `arrow`, `external`, `dot`) |
| `contact.title`, `contact.text`, `contact.note` | Contact page heading, availability line, location line. Heading and availability line also close every other page; the note is also used in the CV summary |
| `contact.help` | What I can help with: `heading` (words between asterisks are orange italics) and `items[]`. Each item: `title` (also the service name search engines see), `text` and `icon` |
| `socials[]` | `label`, `url`, `icon` — footer and Contact; the LinkedIn one becomes the main Contact button |
| `seo.title`, `seo.description` | Fallback title/description; the description also opens llms.txt |
| `seo.pages["/route"]` | Per-page `title` (≤60 characters) and `description` (≤160); every page needs its own |
| `seo.googleVerification`, `seo.bingVerification` | Paste Search Console / Bing codes here; added to every page automatically |

## `about.json` — About page

| Field | Used for |
|---|---|
| `title` | Page heading; words between two `*` are orange italics |
| `bio[]` | Bio paragraphs (placeholders allowed). The sentence "With {years}+ years in …, I've …" also opens the CV summary |
| `skills.groups[]` | Skills chart: each group has `group`, optional `short` (label on the ring), `descriptor`, `items[]` with `name` and `use` (one line on what the tool is for) |
| `softSkills.title`, `softSkills.intro`, `softSkills.items[]` | "Professional skills" on About and in the CV: each item has `name`, `icon` (a name from `Icon.jsx`), `use` (one line written as "I …"; the CV drops the "I") `proof` (a short fact from your work; placeholders work) and optional `figure` (a number set very large above the proof, which makes the panel wide). The wide panels fit when `figure` is on items 1, 4 and 5 |

`journey` (About): `title`, `heading`, optional `intro` and `items[]` with `year` (the large word on the step), `title`, `text`, `icon`. Words between two `*` in a `heading` are shown in orange italics.

## `experience.json` — Experience page

| Field | Used for |
|---|---|
| `title`, `intro` | Page heading and intro (`{years}`, `{companies}` allowed) |
| `roles[]` | Newest first. Each role: `role`, `company`, `period` (`"Feb 2026 – Present"`), `summary`, `impact[]`, `highlights[]` |
| `impact[]` | Results shown as counting numbers: `value` ("600+", "50%", "$200K"), `label`, `cv` (the sentence used for this result in the CV, e.g. "Reduced the fraud rate by 23%.") and an optional `note` (for yourself; no page shows it) |

`cv` must match the site: the same number as `value`, and no other number or name than the page shows for that job. Leave
`cv` out only if the number is already in `highlights`; a number in both would be in the CV twice, so the build stops.

Adding a new job: put it at the top with a period ending in "Present" and change the previous job's "Present" to its
end month. The hero, About, Experience, structured data, CV and the current role in llms.txt update. The page titles,
descriptions and tagline in `site.json` are typed text: change those by hand.

## `projects.json` — Projects page and client work

| Field | Used for |
|---|---|
| `title`, `intro` | Projects page heading and intro |
| `categories[]` | Filter names (only categories with visible projects are shown) |
| `items[]` | Projects: `title`, `summary`, `shows` ("What it shows" line), `category`, `tags[]`, `url` (GitHub or Tableau Public), optional `image`, `cover` (built-in illustration: `latency`, `datapilot`, `greykite`, `fraud`, `churn`, `tickets`, `tripadvisor`, `chatbot-arena`, `online-store`, `radial-chart`, …). **Client projects** have no `url` and add `client` (e.g. "Analytix") and `period`. `"cv": true` puts a project in the CV's Projects section, with its `summary`, `tags` and link (this replaces the old `points`). `"hidden": true` keeps it off the site and the CV. The first visible item is the featured card. |
| `featuredTitle`, `featuredIntro` | Heading and intro of "Selected work" on Home and Projects; words between two `*` are orange italics |
| `casesNote` | Extra sentence about the sliders, shown on Projects only |
| `caseStudies[].art`, `caseStudies[].accent` | Home cards: the picture (`mountain`, `building`, `laptop`, `wave`) and the words of the title shown in orange |
| `caseStudies[].did`, `caseStudies[].architecture` | The architecture panel on Projects: one sentence on what you did, and the diagram as columns of box names, left to right (2 or more columns, 1 to 3 boxes each; the third column is the dark one). Without `architecture` the card has no button |
| `caseStudies[]` | Client-work cards (the first 4 on Home, all of them on Projects): `title`, `company` (as in `experience.json`, without "Pvt. Ltd." if you like), `year`, `problem`, `result` (`value` + `label`; the number must be in that job in `experience.json`), `tags[]`, and the before/after slider: `scene` (the picture: `latency`, `merge`, `secure`, `forecast` or `fraud`) with `before` and `after` (the short caption for each side). Without `scene` the card has no picture |

## `beyond.json` — Beyond Code page and testimonials

| Field | Used for |
|---|---|
| `title`, `intro` | Page heading and intro |
| `achievements[]` | "Roles & recognition": `title`, `issuer`, `period` or `years[]` (shown as chips, and used as an award in structured data), `text`, optional `logo` |
| `communities[]` | Community cards: `name`, `role`, `scope` (Gujarat / India; groups the list in the CV), `url` (Meetup, LinkedIn, Fabric Community…), `cover` (`/images/covers/…-800.webp`), optional `coverPosition` (every cover is cropped to 2:1; this says which part stays visible, e.g. `44% center`), `text` |
| `testimonials[]` | Rotating quotes on Home: `name`, `role` (their designation), `quote` (full original text), `highlight` (an exact phrase from the quote, underlined) |

## `credentials.json` — Credentials page

| Field | Used for |
|---|---|
| `title`, `intro` | Page heading and intro |
| `education[]` | `period`, `institution`, `degree`, optional `note` |
| `certifications[]` | `name`, `issuer`, `logo` (badge in `/images/badges/`), `areas[]` (required; the topics it is linked to in "What they cover". Reuse an existing topic name where it fits; a new name adds a topic), `short` + `headline: true` (used in `{certifications}`) |

## `navigation.json` — menu

`primary[]` menu links (`label`, `path`) and `cta` (the Contact button in the header). Each `path` must be a page of the
site. There is no "Home" link: the logo does that job.

## `seo.json` — facts for search engines and AI tools

Not shown on any page; used by `index.html`, the structured data, `llms.txt`, `robots.txt` and the CV.

| Field | Meaning |
|---|---|
| `siteUrl` | The site address, typed only here (no trailing slash). Also in `public/.htaccess` redirects: change both together |
| `shareImage` | Link-preview image in `public/` |
| `timeZone` | Time zone of the build date, e.g. `Asia/Kolkata` (decides when `{years}` goes up) |
| `region`, `country` | Address in the structured data (city comes from `site.json` → `location`) |
| `areaServed` | Where the services are offered (`makesOffer`; the services are `site.json` → `contact.help.items[].title`) |

Availability ("Open to …") is the first sentence of `site.json` → `contact.note`; `llms.txt` and the CV read it from there.

## `cv.json` — CV-only wording

`summary` and `communities` (`title`, `period`, `points[]`). Placeholders work.

## The CV

The CV is generated from the files above; its own wording is `cv.json` and `impact[].cv` in `experience.json`. See [the CV section of the main README](../../README.md) for what comes from where.
