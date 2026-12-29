# Er. Devanshu Tayal — Portfolio Website

The personal portfolio of **Er. Devanshu Tayal, Senior Tech Lead – Data & AI** (Aegis Soft Tech, Ahmedabad).
Live address: **https://www.devanshutayal.com**

This README explains everything about the project: what it is, how it is built, how content is edited, how it is
published, how quality and security are checked, and what was done while building it. Every folder inside `src/`,
`scripts/` and `.github/` also has its own README with the details for that folder.

> **Just want to change some text, a job, a certification or a photo?** Read [CONTENT-GUIDE.md](CONTENT-GUIDE.md).
> It is written for non-developers. You only ever edit JSON files in `src/content/`, then push.

---

## Contents

1. [What the site is](#1-what-the-site-is)
2. [How it works in one picture](#2-how-it-works-in-one-picture)
3. [Tech stack](#3-tech-stack)
4. [Folder map](#4-folder-map)
5. [Pages](#5-pages)
6. [Editing content](#6-editing-content)
7. [Running it on your computer](#7-running-it-on-your-computer)
8. [Publishing: GitHub first, then upload to Hostinger](#8-publishing-github-first-then-upload-to-hostinger)
9. [Quality checks](#9-quality-checks)
10. [Security](#10-security)
11. [SEO, sharing and AI search](#11-seo-sharing-and-ai-search)
12. [Accessibility](#12-accessibility)
13. [Performance](#13-performance)
14. [The CV](#14-the-cv)
15. [Design system](#15-design-system)
16. [Decisions and history](#16-decisions-and-history)
17. [Troubleshooting](#17-troubleshooting)

---

## 1. What the site is

A fast, static website (no server code, no database, no CMS) that presents Devanshu's work to recruiters, hiring
managers and consulting clients. It is open about availability: full-time, part-time, freelance and consulting.

- **All words, numbers, dates and links live in JSON files** in `src/content/`. Nothing important is hard-coded in
  the page code.
- **Some facts update themselves**: years of experience (counted from 9 Feb 2018), current job title and company,
  number of companies, certification list and count, and number of communities.
- **Publishing is two steps**: get the change ready in GitHub (push to `main`; a GitHub Action checks and builds it),
  then upload the finished `dist/` files (including the hidden `.htaccess`) to Hostinger as a zip. See section 8.
- **Date-based facts use the build date**, not the visitor's clock, so the pages, the CV and the browser always
  agree. The workflow rebuilds on the 1st and 10th of each month to move them on; upload that build to keep them current.

## 2. How it works in one picture

```
 you edit src/content/*.json
            │  git push (main)
            ▼
 GitHub Actions (.github/workflows/build.yml)
   1. npm ci            install exact package versions
   2. npm run lint      code style checks
   3. npm run build     ├─ scripts/validate-content.mjs   (stops the build if content is broken)
                        ├─ vite build --manifest          (React app → dist/)
                        ├─ scripts/build-cv.mjs           (CV PDF generated from the same content)
                        └─ scripts/prerender.mjs          (one finished HTML file per page + SEO files)
   4. keep dist/ as the "site" zip (30 days) and on branch "hostinger"
            │  you download the zip and upload it
            ▼
 Hostinger File Manager → public_html → https://www.devanshutayal.com
```

If any step fails, nothing is published and the live site keeps the previous version.

## 3. Tech stack

| Part | What we use | Why |
|---|---|---|
| UI | React 19 | Component model, fast, well known; pages are turned into HTML at build time and React takes over in the browser |
| Build tool | Vite 8 | Fast builds, code splitting per page |
| Routing | react-router-dom 7 | Clean URLs like `/experience` |
| Icons | lucide-react (+ hand-drawn LinkedIn/GitHub marks) | Consistent line icons |
| Fonts | @fontsource (self-hosted Inter, Instrument Serif, IBM Plex Mono) | No calls to Google, faster first paint |
| Styling | Plain CSS with design tokens (`src/styles/tokens.css`) | No framework, full control |
| Hosting | Hostinger (LiteSpeed web server, reads Apache `.htaccess` rules) | Existing domain host |
| CI/CD | GitHub Actions builds and checks; you upload the result | No secrets needed |

There is no backend, no tracking, no cookies and no analytics (see [Analytics](#analytics-not-switched-on) to add it later).

## 4. Folder map

```
.
├── .github/                 GitHub Actions workflow and Dependabot  → .github/README.md
├── public/                  Files copied to the website as-is (see below)
│   ├── .htaccess            Server rules (LiteSpeed/Apache): redirects, clean URLs, caching, security headers
│   ├── images/
│   │   ├── badges/          Official certification badges (Microsoft, Salesforce, AWS)
│   │   ├── covers/          Community cover images (800 px WebP)
│   │   ├── logo-dt.svg      "DT" logo (~1 KB SVG, used across the whole site and in the browser tab)
│   │   └── portrait-*.webp  Portraits for Home, About, Contact (+ 960 px and 640 px versions for phones)
│   ├── og-image.jpg         1200×630 image shown when the link is shared on LinkedIn/WhatsApp/X
│   ├── favicon.png, apple-touch-icon.png, site.webmanifest (robots.txt is written by the build)
├── scripts/                 Build-time scripts (content checks, CV, prerendering)  → scripts/README.md
├── src/                     The React app  → src/README.md
│   ├── content/             ★ All editable content (JSON)  → src/content/README.md
│   ├── components/          Reusable building blocks  → src/components/README.md
│   ├── pages/               One file per page  → src/pages/README.md
│   ├── layouts/             Header + main + footer frame  → src/layouts/README.md
│   ├── lib/                 Content loading and auto-calculated facts  → src/lib/README.md
│   ├── hooks/               Page title/SEO, scroll-reveal and hydration hooks  → src/hooks/README.md
│   └── styles/              Tokens, typography, global styles  → src/styles/README.md
├── index.html               HTML template (the prerender script fills it per page)
├── vite.config.js           Vite config (also hides the email address and serves the CV in `npm run dev`)
├── eslint.config.js         Lint rules
├── CONTENT-GUIDE.md         How to edit content (for non-developers)
├── CREDITS.md               Licences: fonts, icons, badges and brand marks
└── README.md                This file
```

**Why there is no README inside `public/`:** everything in `public/` is copied onto the live website, so a README
there would become a public web page. That folder is documented here instead.

### `public/` in detail

| File / folder | Purpose | Notes |
|---|---|---|
| `.htaccess` | Server rules for Hostinger (LiteSpeed reads Apache `.htaccess`; the file says what to check after upload) | See [Security](#10-security) and [Performance](#13-performance). It is hidden (starts with a dot); keep it when uploading manually. |
| `images/badges/` | `microsoft-certified-associate.svg` (official Microsoft Associate badge, used for DP-600/700/800), `agentforce-specialist.png` (from Salesforce's badge pack), `tableau-next-consultant.png` (Salesforce's official badge), `aws-ai-practitioner.png` | Referenced from `credentials.json` → `logo`. |
| `images/covers/*-800.webp` | Community cover art, resized to 800 px wide | Referenced from `beyond.json` → `communities[].cover`. |
| `images/portrait-*.webp` | Finished portrait composites supplied by Devanshu | `-960` and `-640` versions are served to phones via `srcset`; the content check asks for the `-960` copy of every portrait. |
| `og-image.jpg` | Share preview image | Name, role and "Microsoft Fabric · Power BI · GenAI". Regenerate if the title changes. |
| `site.webmanifest` | Name and icons when saved to a phone home screen | |
| (no `robots.txt`) | Written into `dist/` by `scripts/prerender.mjs`, so the site address is typed once (`seo.json`) | |

## 5. Pages

| URL | File | What it shows |
|---|---|---|
| `/` | `src/pages/HomePage.jsx` | Name, current role at Aegis, tagline with availability, Work with me / View my work / Download CV, three headline stats (years, team size, certifications), four client case studies with a before/after slider and results, testimonials |
| `/about` | `AboutPage.jsx` | Intro, bio (with auto facts), background, interactive skills chart, signature beside the photo, professional skills (six cards), journey timeline |
| `/experience` | `ExperiencePage.jsx` | Every role: years, title, company, dates, duration, summary, results (count up), bullets |
| `/projects` | `ProjectsPage.jsx` | Featured project + project cards with "What it shows", category filters with counts, then all client case studies ("Selected work") |
| `/beyond` | `BeyondPage.jsx` | Roles & recognition (Tableau Ambassador, Guest Faculty BITS, Packt reviewer), community cards |
| `/credentials` | `CredentialsPage.jsx` | Badge shelf, education, "What they cover" map |
| `/contact` | `ContactPage.jsx` | "Let's talk", availability line, location, LinkedIn, Email me, Copy email, CV, other profiles |
| anything else | `NotFoundPage.jsx` | Friendly 404 with quick links (real 404 status on the server) |

The logo is the link to Home; there is no "Home" entry in the menu. Only the Home page ends with the "Let's talk"
block (**Work with me** and **Download CV**). Contact has its own "Let's talk" hero, and the other pages do not repeat it.

## 6. Editing content

All content is in eight files in `src/content/`:

| File | Controls |
|---|---|
| `site.json` | Name, role, tagline, photos, email, location, career start, stats, CV path, contact text, social links, SEO titles/descriptions |
| `about.json` | About intro, bio paragraphs, skills (groups → items with "use" lines), professional skills |
| `experience.json` | Roles, dates, summaries, results, bullets |
| `projects.json` | Project cards, categories, client case studies (Home and Projects), which projects go in the CV |
| `beyond.json` | Achievements/roles, communities, testimonials |
| `credentials.json` | Education and certifications (badge, what it covers, areas) |
| `navigation.json` | Menu links and the Contact button |
| `seo.json` | Facts only search engines and AI tools see: site address, share image, time zone of the build date, region and country, area served |

**Placeholders** fill themselves in: `{years}`, `{role}`, `{company}`, `{companies}`, `{certifications}`,
`{certCount}`, `{communities}`. They work in the About, Experience and Beyond intros, the bio, the professional skills,
the results' `cv` sentences and the SEO texts; the build stops if one is typed anywhere else. Full guide: [CONTENT-GUIDE.md](CONTENT-GUIDE.md)
and [src/content/README.md](src/content/README.md).

Workflow: edit JSON → `npm run check:content` (optional, the build does it too) → commit → push → upload the build (section 8).

## 7. Running it on your computer

Requires **Node 22**.

```bash
npm install            # once, installs exact versions from package-lock.json
npm run dev            # local dev server with hot reload (http://localhost:5173); also serves the CV
npm run check:content  # validate the JSON content files
npm run lint           # code style checks (ESLint)
npm run build          # content check + production build into dist/ + CV + prerendered pages
npm run preview        # serve the built dist/ (http://localhost:4173)
```

`npm run dev` sends almost empty HTML and lets React draw the page; the prerendered pages exist only after
`npm run build`. The CV needs Google Chrome on your computer in both cases (see [The CV](#14-the-cv)).

## 8. Publishing: GitHub first, then upload to Hostinger

1. **Get it ready in GitHub.** Push to `main` (or open a pull request: it is built and checked, but nothing is
   published from it). GitHub Actions (`.github/workflows/build.yml`) runs lint, the content check and the build.
2. **Download the build.** Open the run in the **Actions** tab and download the **site** artifact (a zip of `dist/`,
   kept 30 days). The same files are also on the `hostinger` branch, one commit per build. Or run `npm run build`
   on your computer and zip the contents of `dist/`.
3. **Upload to Hostinger.** hPanel → Files → File Manager → `public_html`: upload the zip, extract it there so
   `index.html` sits directly in `public_html`, and check that the hidden `.htaccess` is there (turn on "show hidden
   files"). Delete the zip afterwards.
4. **Check and clear the cache.** Run the `curl` checks listed at the top of `public/.htaccess` (one redirect from
   `http://devanshutayal.com`, 404 for a missing page, cache and security headers), open /about, /robots.txt,
   /sitemap.xml and /llms.txt, then purge the Hostinger CDN / LiteSpeed cache.

**Monthly:** the workflow also rebuilds on the 1st and 10th of each month so "8+ years" and job durations move on.
Upload that build as above. If you don't, the live site keeps the numbers of its build date, which still match its CV.

**Optional automation:** Hostinger's Git deployment (hPanel → Websites → Manage → Advanced → GIT, branch `hostinger`,
Auto Deployment + a GitHub webhook) can pull the `hostinger` branch instead of steps 2–3. It needs an empty
`public_html` the first time.

## 9. Quality checks

| Check | Where | What it catches |
|---|---|---|
| Content validator | `scripts/validate-content.mjs` (runs before every build; also on pull requests) | Broken JSON, missing required fields, bad links (only `https://`, `/` or `mailto:` allowed), links to pages that don't exist, wrong, reversed or future dates, jobs not listed newest first, more than one "Present" job, entries listed twice, unknown `{placeholders}` or ones where they aren't filled in, missing image files, image values that are not `/images/...` paths, unknown icon, `scene` or `cover` names (lists in `src/lib/registry.js`), a missing 960 px portrait copy, project categories not in the list, CV sentences or case studies that say something the site doesn't |
| ESLint | `eslint.config.js` | Code mistakes and React hooks rules in `src/`; the build scripts and config files are linted for Node |
| `npm audit` | — | Known vulnerable packages (currently 0) |
| Dependabot | `.github/dependabot.yml` | Monthly update pull requests for npm packages and pinned GitHub Actions |

The review before publishing and its open items are in `REVIEW-before-publishing.md`.

## 10. Security

Configured in `public/.htaccess`, tested against a local Apache server. Hostinger runs LiteSpeed, which reads the
same rules; the file lists the checks to run after each upload.

- **HTTPS only**, one canonical host (`https://www.devanshutayal.com`); redirects use the fixed domain so a spoofed
  `Host` header cannot redirect visitors elsewhere.
- **Security headers on every response**: Content-Security-Policy (`script-src 'self'`, no third-party resources),
  Strict-Transport-Security, X-Content-Type-Options `nosniff`, Referrer-Policy, X-Frame-Options `SAMEORIGIN`,
  Permissions-Policy (camera/microphone/location off).
- **No directory listing**; folder addresses and hidden files or folders (such as `.git`) are refused (403) and show the branded "Page not found" page; missing pages return a real 404.
- **No email address in the pages**: the site's JavaScript holds it reversed and base64-encoded, "Email me" opens the mail
  app only on click and "Copy email" copies it, so simple bots that scan pages don't find it. The address appears on the
  Contact page only if the browser refuses to copy. The build stops if it ever ends up in a page's HTML.
  **It is not secret, though:** it is plain text in `src/content/site.json`, so anyone can read it in the public GitHub
  repository, and it is in the CV PDF on purpose, as a CV needs it. Make the repository private if that matters.
- **No secrets** anywhere; GitHub Actions are pinned to exact commit SHAs; the build job is read-only; only the
  publish job can write, only to the `hostinger` branch, and never for pull requests.
- **Content is never rendered as raw HTML**, so text in JSON cannot inject script.

## 11. SEO, sharing and AI search

Generated by `scripts/prerender.mjs` at build time:

- **One real HTML file per page** with the full page content and its own title (≤60 characters), description (≤160), canonical URL,
  Open Graph and Twitter tags (large image card), so visitors, link previews and crawlers get the finished page without
  running JavaScript. In the browser React takes over the same HTML ("hydration").
- **Structured data (JSON-LD)** describing the Person: name "Devanshu Tayal" with "Er." as `honorificPrefix`, the
  Home portrait as image, job title, employer, address (city from `site.json`, region and country from `seo.json`),
  education, certifications, award, communities, skills, services (`makesOffer`, the Contact page's "What I can help with"
  items) and social profiles (LinkedIn as `www.linkedin.com`). Home and About are `ProfilePage`s, Contact a
  `ContactPage`; About is also `og:type` `profile` in link previews.
- **Descriptions longer than 155 characters are cut at a word** with "…" (the content check warns about them).
- **One address per page**: `/index.html` and `/about/index.html` redirect to `/` and `/about`, and trailing slashes
  are dropped (`public/.htaccess`).
- **`sitemap.xml`** (all pages + the CV; `<lastmod>` comes from each page's last commit, never from the build date, so that nothing claims everything
  changed on each push), **`robots.txt`**, a real **404** page (noindex).
- **`llms.txt`**: a plain summary for AI assistants with a Facts block (role, location and ways of working and
  availability from `site.json` → `contact.note`, services, experience, certifications, CV link, contact).
- **`robots.txt`** is written by the build with the sitemap address from `seo.json`.
- **Search Console / Bing**: paste verification codes into `site.json` → `seo.googleVerification` /
  `seo.bingVerification` and they are added to every page automatically.

### Analytics (not switched on)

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

## 12. Accessibility

- Skip link, landmarks, one `h1` per page, headings in order, focus moved to the new page's heading after navigation
  and announced to screen readers.
- Every image has alt text; every button and link has a name; visible focus outlines.
- Colour contrast checked (body and muted text pass WCAG AA).
- Keyboard support for the menu (Escape returns focus), testimonials (arrow keys), skills chart (arrows, Enter,
  Escape), the before/after sliders (arrow keys) and project filters.
- Testimonials change by themselves but have a Pause button, and wait while someone points at the quote.
- Animated numbers keep the real final value in the page text for screen readers and copy/paste.
- Everything animated respects the "reduce motion" setting.

## 13. Performance

- Each page arrives as finished HTML, with its stylesheet, main fonts and portrait requested early.
- Each page's code is a separate file (lazy routes). It starts loading when someone points at, touches or tabs to a link,
  so the page opens at once. If a file can't be loaded (usually after a new deploy), the browser loads the page in full.
- Fonts are self-hosted Latin subsets with `font-display: swap`.
- Portraits use responsive `srcset` (640 or 960 px on phones, 1199 px only on large screens); the logo is a 1 KB SVG;
  community covers are 800 px WebP.
- Caching: built JS, CSS and fonts are cached for a year (their names change on every build); images, favicon,
  share image, manifest, robots.txt, llms.txt and the sitemap for a week; HTML and the CV are always re-checked so
  new uploads appear immediately. Text files are served as UTF-8 and compressed.

## 14. The CV

**The CV is generated only from the website content, on every build**, so it can't disagree with the site. There is no
separate CV text file. Change a
job, number, certification or community in `src/content/` and push: the website and the CV update together.

- Script: `scripts/build-cv.mjs` (runs automatically in `npm run build`; on its own: `npm run build:cv`).
- Output: `dist/cv/Devanshu-Tayal-CV.pdf` (the path comes from `site.json` → `cv`). It is not stored in the repo.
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

## 15. Design system

Dark charcoal background (`#101415`), ivory text (`#f1ebe2`), orange accent (`#ef9148`); Instrument Serif for
headings, Inter for body text. All colours, spacing, radii and type sizes are tokens in `src/styles/tokens.css`. One
section-heading size (`--section-title`) is used everywhere. Details: [src/styles/README.md](src/styles/README.md).

## 16. Decisions and history

Key decisions made with Devanshu while building the site:

- **Content in JSON, not a CMS or Google Sheet**, so updates are a commit and a push.
- **Devanshu pushes to GitHub himself**; tooling never pushes without his say-so.
- **No visible email address** on the site; contact through LinkedIn, Email me (on click) or Copy email. The one exception:
  if the browser blocks copying, Contact shows the address so it can be copied by hand.
- **Name shown as "Er. Devanshu Tayal"**; current role Senior Tech Lead – Data & AI at Aegis Soft Tech (team of 10+).
- **Availability stated in words** (full-time, part-time, freelance, consulting), not as a badge.
- **Each number appears once per page**; results live with the work they came from.
- **Client work** (with results) is on Home, Experience and Projects; client names stay private, and the before/after
  pictures are illustrations, not client data.
- **Certifications show official badges without external links**.
- **No serial numbers and no page-edge divider lines** anywhere.
- **Full testimonials**, exactly as written, with name and designation only.

## 17. Troubleshooting

| Problem | Fix |
|---|---|
| Red X in GitHub **Actions** | Open the failed run; the content check prints the file and field to fix |
| Pushed but the live site didn't change | Pushing only builds; download the "site" zip and upload it (section 8), then purge the Hostinger cache |
| Build says "CV not built: Google Chrome … was not found" | Install Chrome locally or set `CHROME_PATH`; GitHub's build machines already have it |
| Download CV button missing | `site.json` → `cv` is empty |
| In `npm run dev`, the CV opens as "The CV could not be generated" | The reason is under that line and in the terminal; usually Chrome is missing (see the row above) |
| Build says "dist/.vite/manifest.json is missing" | Run the whole build with `npm run build`, not `prerender.mjs` on its own |
| Build says a page "is not in PAGES in src/lib/registry.js" | Add the new page to `PAGES` in `src/lib/registry.js` (App, prerender and the content check all read it) |
| Build says "the page HTML contains the email address" | The address was typed into a text; remove it there. It belongs only in `site.json` → `email` |
| A page shows "This page didn't load" | The page's code hit an error; reload, then check the browser console |
| A new image doesn't show | Put it under `public/images/` and reference it as `/images/name.webp`; the build fails if the file is missing |
| Build says a placeholder is unknown or "not filled in here" | Use only the placeholders and places listed in section 6, or type the value |
