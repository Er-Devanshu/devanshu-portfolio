<div align="center">

<a href="https://www.devanshutayal.com"><img src="docs/readme/hero.svg" width="100%" alt="Devanshu Tayal, Senior Tech Lead, Data and AI. The source code of devanshutayal.com"></a>

<br>

[![Live site](https://img.shields.io/badge/Live_site-devanshutayal.com-ef9148?style=for-the-badge)](https://www.devanshutayal.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-er--devanshut-0a66c2?style=for-the-badge)](https://www.linkedin.com/in/er-devanshut)
[![Build](https://img.shields.io/github/actions/workflow/status/Er-Devanshu/devanshu-portfolio/build.yml?branch=main&style=for-the-badge&label=Build)](https://github.com/Er-Devanshu/devanshu-portfolio/actions)

</div>

This is the portfolio of **Er. Devanshu Tayal**, Senior Tech Lead, Data & AI at Aegis Soft Tech, Ahmedabad. It is built for
recruiters, hiring managers and consulting clients. There is no server code, database or CMS: **the words live in JSON
files, a script turns them into finished pages, and GitHub and Hostinger put them online.**

> **Just want to change a job, a certification or a photo?** Jump to [Editing content](#editing-content). No coding needed.

**On this page:** [What the website is](#what-the-website-is) · [The tour](#the-tour) · [How it works](#how-it-works) · [AI and search](#ai-and-search) · [Run, edit, publish](#run-edit-publish) · [Quality](#quality) · [Inside the code](#inside-the-code)

## What the website is

**What we are doing:** giving Devanshu one address that shows what they have built, what results it had and how to reach them.

**Who it is for:** recruiters and hiring managers, and clients looking for data and AI consulting. They are open to full-time,
part-time, freelance and consulting work.

**What a visitor finds:** client projects with their results, side projects with code or live dashboards, the job history,
the six communities they lead, their certifications and degrees, a downloadable CV and a way to get in touch.

**The rules we hold it to:**

- Every number and claim comes from the content files, and client names stay private.
- A visitor should get the point quickly, on a phone as well as a laptop.
- No tracking, no cookies and nothing to log in to.
- Anyone who can edit a text file can update it.

## The tour

<img src="docs/readme/t-tour.svg" width="100%" alt="Take the tour: seven pages, one story">

<table>
<tr><td width="50%" valign="top"><a href="https://www.devanshutayal.com/"><img src="docs/readme/home.jpg" alt="<b>Home</b>. Who, what, proof and testimonials."></a><br><b>Home</b>. Who, what, proof and testimonials.</td><td width="50%" valign="top"><a href="https://www.devanshutayal.com/about"><img src="docs/readme/about.jpg" alt="<b>About</b>. From fraud analyst to team lead, plus a skills ring."></a><br><b>About</b>. From fraud analyst to team lead, plus a skills ring.</td></tr>
<tr><td width="50%" valign="top"><a href="https://www.devanshutayal.com/experience"><img src="docs/readme/experience.jpg" alt="<b>Experience</b>. Every job drawn on its real months."></a><br><b>Experience</b>. Every job drawn on its real months.</td><td width="50%" valign="top"><a href="https://www.devanshutayal.com/projects"><img src="docs/readme/projects.jpg" alt="<b>Projects</b>. Before/after sliders and architecture diagrams."></a><br><b>Projects</b>. Before/after sliders and architecture diagrams.</td></tr>
<tr><td width="50%" valign="top"><a href="https://www.devanshutayal.com/beyond"><img src="docs/readme/beyond.jpg" alt="<b>Beyond Code</b>. The communities and the recognition."></a><br><b>Beyond Code</b>. The communities and the recognition.</td><td width="50%" valign="top"><a href="https://www.devanshutayal.com/credentials"><img src="docs/readme/credentials.jpg" alt="<b>Credentials</b>. Badges, degrees and what each one covers."></a><br><b>Credentials</b>. Badges, degrees and what each one covers.</td></tr>
<tr><td colspan="2"><a href="https://www.devanshutayal.com/contact"><img src="docs/readme/contact.jpg" alt="Contact page"></a><br><b>Contact</b>. Email, LinkedIn, profiles, CV, and what I can help with.</td></tr>
</table>

There is also a [Privacy](https://www.devanshutayal.com/privacy) page and a friendly 404.

## How it works

<img src="docs/readme/t-how.svg" width="100%" alt="From a JSON edit to a live page">

```mermaid
flowchart LR
  A["Edit src/content/*.json"] -->|git push| B["GitHub Actions"]
  B --> C["1. Check content"]
  C --> D["2. Build with Vite"]
  D --> E["3. Make the CV PDF"]
  E --> F["4. Prerender pages,<br>SEO and agent files"]
  F --> G["hostinger branch"]
  G -->|Hostinger Git deploy| H(["devanshutayal.com"])
```

If any step fails, nothing is published and the live site stays as it was.

**Things that update themselves:** years of experience (counted from 9 Feb 2018), current title and company, number of
companies, certifications and communities. They use the build date, and the workflow rebuilds on the 1st and 10th of
every month, so the pages, the CV and the browser always agree.

<details>
<summary><b>The tech stack, and why each piece is there</b></summary>
<br>

| Part | What we use | Why |
|---|---|---|
| UI | React 19 | Component model, fast, well known; pages are turned into HTML at build time and React takes over in the browser |
| Build tool | Vite 8 | Fast builds, code splitting per page |
| Routing | react-router-dom 7 | Clean URLs like `/experience` |
| Icons | lucide-react (+ hand-drawn LinkedIn/GitHub marks) | Consistent line icons |
| Fonts | @fontsource (self-hosted Inter, Instrument Serif, IBM Plex Mono) | No calls to Google, faster first paint |
| Styling | Plain CSS with design tokens (`src/styles/tokens.css`) | No framework, full control |
| Hosting | Hostinger (LiteSpeed web server, reads Apache `.htaccess` rules) | Existing domain host |
| CI/CD | GitHub Actions builds and checks; Hostinger deploys the result | No secrets needed |

There is no backend, no tracking, no cookies and no analytics (see *Analytics* below to add it later).

</details>

## AI and search

<img src="docs/readme/t-agents.svg" width="100%" alt="Readable by people and by AI">

| What | How |
|---|---|
| **Finished HTML** | Every page has its full content, title, description and share tags before any JavaScript runs |
| **Structured data** | JSON-LD describing the person: role, employer, education, certifications, communities, services, profiles and email |
| **For AI assistants** | `llms.txt`, plus a Markdown copy of every page for any request with `Accept: text/markdown` |
| **For in-browser agents** | A read-only `get_profile` tool through [WebMCP](src/lib/webmcp.js), where the browser supports it |
| **Content signals** | `robots.txt` says: search yes, AI answers yes, AI training no |
| **Freshness** | `sitemap.xml` dates each page by the last commit that changed it |
| **Discovery** | A `Link` header on every page points to `llms.txt` |

The server rules live in [`public/.htaccess`](public/.htaccess) and the generated files come from
[`scripts/prerender.mjs`](scripts/prerender.mjs). Google and Bing verification codes go in `site.json` → `seo`.

## Run, edit, publish

<img src="docs/readme/t-run.svg" width="100%" alt="Run it, change it, publish it">

### Run it

Needs **Node 22**, and Google Chrome for the CV.

```bash
npm install            # once
npm run dev            # http://localhost:5173, with hot reload
npm run build          # checks, then builds everything into dist/
npm run preview        # serve dist/ at http://localhost:4173
```

Also: `npm run check:content`, `npm run lint` and `npm run build:cv:copy`.

### Editing content

Everything a visitor reads lives in `src/content/`. Edit a file on GitHub or on your computer, keep the quotes and commas,
save and push. If something is wrong, the build names the file and field, and the live site stays as it was.

| File | What it controls |
|---|---|
| `site.json` | Name, tagline, photos, email, social links, contact page, page titles |
| `about.json` | Story, skills, journey timeline |
| `experience.json` | Jobs, dates, results |
| `projects.json` | Projects, client case studies and their architecture diagrams |
| `beyond.json` | Communities, recognition, testimonials |
| `credentials.json` | Degrees and certifications |
| `cv.json` | The CV's summary and community bullets |
| `navigation.json` | Menu |
| `seo.json` | Site address, region, share image |

Write `{years}`, `{role}`, `{company}`, `{companies}`, `{certifications}`, `{certCount}` or `{communities}` where a
supported field (intros, bio, professional skills, CV sentences and SEO texts) should fill itself in. A typo stops the build instead of reaching the site.

Common changes:

| I want to | Do this |
|---|---|
| Add a job | In `experience.json`, add it at the top with a period ending in `Present`, and give the previous job its end month |
| Add a certification | Put the badge in `public/images/badges/`, then add it to `credentials.json` with its `areas` |
| Add a project | Add it to `items` in `projects.json` with a `title`, `summary`, `category`, `tags` and `url` |
| Add a community | Add it to `beyond.json` → `communities`, with a cover in `public/images/covers/` |
| Change a photo | Replace the portrait in `public/images/`, including its `-960` and `-640` copies |
| Hide something | Give a project `"hidden": true` |
| Change the CV | Edit the content, run `npm run build:cv:copy` and commit the new PDF |

### Publishing

```bash
git add -A
git commit -m "Describe the change"
git push origin main
```

GitHub Actions builds the site onto the `hostinger` branch. In hPanel → Websites → Manage → Advanced → **Git**, Hostinger
deploys that branch (never `main`, which is source code). Press **Deploy** there if auto deployment is off, then purge the
CDN cache. You can also download the **site** zip from the Actions run and extract it into `public_html`.
The `curl` checks at the top of `public/.htaccess` confirm redirects, the 404 and the headers.

## Quality

<img src="docs/readme/t-care.svg" width="100%" alt="Checked before it ships">

<details>
<summary><b>Quality checks</b></summary>
<br>

| Check | Where | What it catches |
|---|---|---|
| Content validator | `scripts/validate-content.mjs` (runs before every build; also on pull requests) | Broken JSON, missing required fields, bad links (only `https://`, `/` or `mailto:` allowed), links to pages that don't exist, wrong, reversed or future dates, jobs not listed newest first, more than one "Present" job, entries listed twice, unknown `{placeholders}` or ones where they aren't filled in, missing image files, image values that are not `/images/...` paths, unknown icon, `scene` or `cover` names (lists in `src/lib/registry.js`), a missing 960 px portrait copy, project categories not in the list, CV sentences or case studies that say something the site doesn't |
| ESLint | `eslint.config.js` | Code mistakes and React hooks rules in `src/`; the build scripts and config files are linted for Node |
| `npm audit` | — | Known vulnerable packages  |
| Dependabot | `.github/dependabot.yml` | Monthly update pull requests for npm packages and pinned GitHub Actions |

</details>

<details>
<summary><b>Security</b></summary>
<br>

Configured in `public/.htaccess`, tested against a local Apache server. Hostinger runs LiteSpeed, which reads the
same rules; the file lists the checks to run after each deploy.

- **HTTPS only**, one canonical host (`https://www.devanshutayal.com`); redirects use the fixed domain so a spoofed
  `Host` header cannot redirect visitors elsewhere.
- **Security headers on every response**: Content-Security-Policy (`script-src 'self'`, no third-party resources),
  Strict-Transport-Security, X-Content-Type-Options `nosniff`, Referrer-Policy, X-Frame-Options `SAMEORIGIN`,
  Permissions-Policy (camera/microphone/location off).
- **No directory listing**; folder addresses and hidden files or folders (such as `.git`) are refused (403) and show the branded "Page not found" page; missing pages return a real 404.
- **No visible email address**: the site's JavaScript holds it reversed and base64-encoded and opens the mail app only on
  click. **It is not secret, though.** It is plain text in `src/content/site.json` (public on GitHub), in the CV PDF, and in
  the structured data of each page so that AI agents can find it.
- **No secrets** anywhere; GitHub Actions are pinned to exact commit SHAs; the build job is read-only; only the
  publish job can write, only to the `hostinger` branch, and never for pull requests.
- **Content is never rendered as raw HTML**, so text in JSON cannot inject script.

</details>

<details>
<summary><b>Accessibility</b></summary>
<br>

- Skip link, landmarks, one `h1` per page, headings in order, focus moved to the new page's heading after navigation
  and announced to screen readers.
- Every image has alt text; every button and link has a name; visible focus outlines.
- Colour contrast checked (body and muted text pass WCAG AA).
- Keyboard support for the menu (Escape returns focus), testimonials (arrow keys), skills chart (arrows, Enter,
  Escape), the before/after sliders (arrow keys) and project filters.
- Testimonials change by themselves but have a Pause button, and wait while someone points at the quote.
- Animated numbers keep the real final value in the page text for screen readers and copy/paste.
- Everything animated respects the "reduce motion" setting.

</details>

<details>
<summary><b>Performance</b></summary>
<br>

- Each page arrives as finished HTML, with its stylesheet, main fonts and portrait requested early.
- Each page's code is a separate file (lazy routes). It starts loading when someone points at, touches or tabs to a link,
  so the page opens at once. If a file can't be loaded (usually after a new deploy), the browser loads the page in full.
- Fonts are self-hosted Latin subsets with `font-display: swap`.
- Portraits use responsive `srcset` (640 or 960 px on phones, 1199 px only on large screens); the logo is a 1 KB SVG;
  community covers are 800 px WebP.
- Caching: built JS, CSS and fonts are cached for a year (their names change on every build); images, favicon,
  share image, manifest, robots.txt, llms.txt and the sitemap for a week; HTML and the CV are always re-checked so
  new deploys appear immediately. Text files are served as UTF-8 and compressed.

</details>

Tested so far: lint, content check, build, Lighthouse and a local Apache server. **Not yet tested:** Safari, Firefox and a real phone.

## Inside the code

<img src="docs/readme/t-map.svg" width="100%" alt="Find your way around">

```text
src/
  main.jsx            starts React (attaches to the prebuilt HTML)
  App.jsx             routes, lazy loading, scroll and focus on page change
  entry-server.jsx    renders each page to HTML during the build
  content/            every editable word and number (JSON)
  pages/              one .jsx and .css per page
  components/         header, footer, buttons, sliders, charts, cards
  layouts/            the frame: skip link, header, main, footer
  hooks/              page title and SEO tags, scroll reveal, hydration
  lib/                content loading, self-updating facts, email, agent tool
  styles/             colours, type, global rules and motion
scripts/
  validate-content.mjs  stops the build if content is wrong
  build-cv.mjs          makes the CV PDF
  prerender.mjs         pages, 404, sitemap, robots.txt, llms.txt, Markdown
public/               copied to the site as it is, including .htaccess
.github/              build and publish workflow, Dependabot
docs/readme/          the pictures in this README
```

### How a page is made

1. `lib/content.js` loads the JSON and fills in facts such as `{years}` and `{role}`.
2. A component in `pages/` draws the page from it. Text is never typed into components, apart from the Privacy page.
3. At build time `prerender.mjs` saves that page as HTML with its title, description and structured data.
4. In the browser, React takes over the same HTML, and other pages load as you point at their links.

**To add a page:** add it to `PAGES` in `src/lib/registry.js`, create it in `src/pages/`, and give it a title and
description in `site.json` → `seo.pages`. Add it to `navigation.json` if it belongs in the menu.

### The main building blocks

| Piece | What it does |
|---|---|
| `Header`, `Footer` | Menu (with a phone version), social icons, Privacy link |
| `SignalField` | The moving data points behind the Home heading, with a pause button |
| `ProofRail`, `WorkCards`, `Testimonials` | Home: headline numbers, selected work, recommendations |
| `Journey`, `SkillsSunburst`, `SkillCards` | About: the timeline, the skills ring, professional skills |
| `CaseStudies`, `ArchitectureDialog` | Projects: before/after sliders and architecture diagrams |
| `CoverageMap` | Credentials: which certification covers which topic |
| `HelpCards` | Contact: what I can help with |
| `EmailLink`, `CvButton` | Open the mail app on click, download the CV |

<details>
<summary><b>What is in public/</b></summary>
<br>

| File / folder | Purpose | Notes |
|---|---|---|
| `.htaccess` | Server rules for Hostinger (LiteSpeed reads Apache `.htaccess`; the file says what to check after upload) | See *Security* and *Performance* above. It is hidden (starts with a dot); keep it when uploading manually. |
| `images/badges/` | `microsoft-certified-associate.svg` (official Microsoft Associate badge, used for DP-600/700/800), `agentforce-specialist.png` (from Salesforce's badge pack), `tableau-next-consultant.png` (Salesforce's official badge), `aws-ai-practitioner.png` | Referenced from `credentials.json` → `logo`. |
| `images/covers/*-800.webp` | Community cover art, resized to 800 px wide | Referenced from `beyond.json` → `communities[].cover`. |
| `images/portrait-*.webp` | Finished portrait composites supplied by Devanshu | `-960` and `-640` versions are served to phones via `srcset`; the content check asks for the `-960` copy of every portrait. |
| `og-image.jpg` | Share preview image | Name, role and "Microsoft Fabric · Power BI · GenAI". Regenerate if the title changes. |
| `site.webmanifest` | Name and icons when saved to a phone home screen | |
| `cv/` | A saved copy of the CV, used when the build machine has no Chrome | `npm run build:cv:copy` |
| `robots.txt` in `dist/` | Written into `dist/` by `scripts/prerender.mjs`, so the site address is typed once (`seo.json`) | |

</details>

<details>
<summary><b>How the CV is made</b></summary>
<br>

**The CV is generated from the website content on every build**, so it can't disagree with the site. The only
CV-only wording is `cv.json` (summary and community bullets) and `impact[].cv`. Change a
job, number, certification or community in `src/content/` and push: the website and the CV update together.

- Script: `scripts/build-cv.mjs` (runs automatically in `npm run build`; on its own: `npm run build:cv`).
- Output: `dist/cv/Devanshu-Tayal-CV.pdf` (the path comes from `site.json` → `cv`). A copy is kept in `public/cv/` for servers without Chrome (such as Hostinger's build); refresh it with `npm run build:cv:copy` after content changes.
- In `npm run dev` the Download CV button works too: the same script prints the CV when it is asked for, and again after a
  content file changes (`vite.config.js`).
- Design: the same as Devanshu's own resume — serif type (Charis SIL, an open-licence version of Charter, bundled
  so it looks identical on every machine), green `#316C56` name and headings, olive-gold rules, dash bullets, bold
  right-aligned dates, italic job titles, US Letter.
- Content sources:

| CV section | Comes from |
|---|---|
| Name, contact line | `site.json` (name, location, email, LinkedIn and GitHub from `socials`) |
| Summary | Put together from `site.json` (role, `contact.note`, which holds the "Open to …" availability), the bio sentence with `{years}` in `about.json`, the current job's `summary` in `experience.json`, and current or yearly roles in `beyond.json` → `achievements` |
| Technical Skills | `about.json` skill groups |
| Professional Skills | `about.json` → `softSkills` |
| Experience | `experience.json`: title, company, dates, `highlights`, plus each result's `impact[].cv` sentence |
| Projects | `projects.json` items with `"cv": true` (the Analytix platform and DataPilot): `summary`, `tags` and link |
| Education, Certifications | `credentials.json` (official names: "Microsoft Certified: …", "Salesforce Certified …") |
| Leadership & Community | `beyond.json` achievements + communities |

- `impact[].cv` is the only wording that is not on the site. The content check makes sure it gives the same number as the
  result it stands for and adds no number or name the site doesn't show for that job. It also stops a result from being
  in both `cv` and `highlights`, so the CV doesn't say it twice.
- The site's first person is removed: "I teach …" becomes "Teach …".
- It is printed to PDF by headless Chrome (pre-installed on GitHub's build machines and on Macs; set `CHROME_PATH`
  if needed), then its document properties (Title, Author, Subject, Keywords) are set with `pdf-lib`.
- The text is real text in reading order, so ATS software reads each company with its dates, then its bullets.

</details>

<details>
<summary><b>Design system</b></summary>
<br>

Dark charcoal background (`#101415`), ivory text (`#f1ebe2`), orange accent (`#ef9148`); Instrument Serif for
headings, Inter for body text. All colours, spacing, radii and type sizes are tokens in `src/styles/tokens.css`. One
section-heading size (`--section-title`) is used everywhere. Page motion is in `motion.css` and switches off with reduced motion.

</details>

<details>
<summary><b>Decisions made along the way</b></summary>
<br>

Key decisions made with Devanshu while building the site:

- **Content in JSON, not a CMS or Google Sheet**, so updates are a commit and a push.
- **Devanshu pushes to GitHub himself**; tooling never pushes without his say-so.
- **No visible email address** on the site; contact through LinkedIn, Email me (on click). The address is
  still given to agents in the structured data, and printed in the CV.
- **Name shown as "Er. Devanshu Tayal"**; current role Senior Tech Lead – Data & AI at Aegis Soft Tech (team of 10+).
- **Availability stated in words** (full-time, part-time, freelance, consulting), not as a badge.
- **Each number appears once per page**; results live with the work they came from.
- **Client work** (with results) is on Home, Experience and Projects; client names stay private, and the before/after
  pictures are illustrations, not client data.
- **Certifications show official badges without external links**.
- **No serial numbers and no page-edge divider lines** anywhere.
- **Full testimonials**, exactly as written, with name and designation only.

</details>

<details>
<summary><b>Analytics (not switched on)</b></summary>
<br>

There is no tracking. Whether to add it is Devanshu's decision. The site is ready for it:

- Contact, LinkedIn, email and CV links carry `data-track="contact_click" | "linkedin_click" | "email_click" |
  "email_copy" | "cv_download"`, and each click also fires a `site:track` event on `document`
  (`src/lib/track.js`). Nothing is sent anywhere until a tag listens for these.
- To add Google Analytics 4: (1) put the GA4 snippet in `index.html` as a **file** (for example `public/ga.js` that
  calls `gtag('config', 'G-XXXX')` and `document.addEventListener("site:track", (e) => gtag("event", e.detail.event))`),
  because inline scripts are blocked; (2) in `public/.htaccess` add `https://www.googletagmanager.com` to
  `script-src`, and `https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`
  to `connect-src` and `img-src`; (3) GA4 sets cookies, so for visitors from the EU/UK add a consent banner (or use
  Google's Consent Mode with analytics off until accepted) and mention it in a privacy note; (4) mark
  `contact_click`, `linkedin_click`, `email_click` and `cv_download` as key events in GA4 for Google Ads.
  With Google Tag Manager instead, use a "Click – All Elements" trigger on `[data-track]`.

</details>

<details>
<summary><b>Troubleshooting</b></summary>
<br>

| Problem | Fix |
|---|---|
| Red X in GitHub **Actions** | Open the failed run; the content check prints the file and field to fix |
| Pushed but the live site didn't change | Wait for the Actions run to finish, press **Deploy** in hPanel if auto deployment is off, then purge the Hostinger cache |
| Build says "CV not built: Google Chrome … was not found" | Install Chrome locally or set `CHROME_PATH`; GitHub's build machines already have it |
| Download CV button missing | `site.json` → `cv` is empty |
| In `npm run dev`, the CV opens as "The CV could not be generated" | The reason is under that line and in the terminal; usually Chrome is missing (see the row above) |
| Build says "dist/.vite/manifest.json is missing" | Run the whole build with `npm run build`, not `prerender.mjs` on its own |
| Build says a page "is not in PAGES in src/lib/registry.js" | Add the new page to `PAGES` in `src/lib/registry.js` (App, prerender and the content check all read it) |
| Build says "the page HTML contains the email address" | The address was typed into a text; remove it there. It belongs only in `site.json` → `email` |
| A page shows "This page didn't load" | The page's code hit an error; reload, then check the browser console |
| A new image doesn't show | Put it under `public/images/` and reference it as `/images/name.webp`; the build fails if the file is missing |
| Build says a placeholder is unknown or "not filled in here" | Use only the placeholders and places listed in [editing content](#editing-content), or type the value |
| Live site is blank and the tab says `%SITE_TITLE%` | Hostinger is deploying the `main` branch (source code). Point its Git settings at the `hostinger` branch |

</details>

---

<sub>Licences for fonts, icons, badges and brand marks: [CREDITS.md](CREDITS.md).</sub>
