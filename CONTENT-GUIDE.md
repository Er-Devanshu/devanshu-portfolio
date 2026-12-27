# Content guide (no coding needed)

Everything you can read on the website (and in your CV) comes from the seven JSON files in `src/content/`. To change the site:

1. Open the file on **github.com** (click the file, then the pencil icon) or in any text editor.
2. Change the text between the double quotes.
3. **Commit** (on GitHub: "Commit changes" on the `main` branch) or `git push`.
4. About 2 minutes later the change is live (once the one-time Hostinger setup in the README is done).

If you make a mistake, the site does **not** break: the build stops, GitHub shows a red X with the exact problem, and
the live site keeps its previous version. Fix it and commit again.

For the developer-level reference of every field, see [src/content/README.md](src/content/README.md).

---

## Which file does what

| File | What it controls |
|---|---|
| `site.json` | Your name, job title, tagline, `statement` (the large sentence on Home), photos, email (used by the Email buttons and printed in the CV; the website shows it only if a visitor's browser refuses to copy it), location, career start date, the Home stats (three show: years, team size, certifications), the CV file, each portrait (it also needs a 960 px copy named `…-960.webp`), the Contact text (also shown in the closing block on Home), social links, and Google titles/descriptions for every page |
| `seo.json` | Facts only search engines and AI tools see: the site address, share image, region (Gujarat), country, area served, and the time zone used for the build date. The "Open to …" availability and the services come from `site.json` → `contact` (`note`, `help`) |
| `about.json` | About page: heading, intro, bio paragraphs, the skills chart (each skill has a short "what it's for" line) and your professional (soft) skills. Both also appear in the CV |
| `experience.json` | Experience page: every job, its dates, summary, results (the counting numbers) and bullet points |
| `projects.json` | Projects page cards, the category filters, the **client work** cards (the first four on Home, all of them on Projects), and which projects go in the CV |
| `beyond.json` | Beyond Code page (roles & recognition, community cards) and the testimonials on Home |
| `credentials.json` | Credentials page: education and certifications (badges, "What the certifications cover" table) |
| `navigation.json` | The menu links. There is no "Home" link: the logo takes visitors home |

There is no file for the CV. It is made from the files above.

---

## Common tasks

### Change your job (new role)

In `experience.json`, add a new block at the **top** of `roles`:

```json
{
  "role": "Your New Title",
  "company": "New Company Pvt. Ltd.",
  "period": "Dec 2026 – Present",
  "summary": "One sentence on what you lead or own.",
  "impact": [
    { "value": "40%", "label": "Less manual effort", "cv": "Cut manual effort by 40%." }
  ],
  "highlights": [
    "First bullet.",
    "Second bullet."
  ]
}
```

Then change the old job's `"Present"` to its end month, e.g. `"Feb 2026 – Nov 2026"`.
The Home hero, About page, CV and the job details Google and AI assistants read switch to the new title and company
automatically. Only one job may end in "Present", and a month that hasn't happened yet is refused.

Some text mentions your job but is typed, so check it too: in `site.json` the `tagline`, the stats and the Google titles
and descriptions (`seo`). The picture shown when the link is shared (`public/og-image.jpg`) also has your title on it.

Each result in `impact` has a `cv` line: the same result as a sentence for the CV. It must give the same number as
`value` and may not mention a number or tool that the site doesn't show for that job.

### Add a certification

1. Save the badge image in `public/images/badges/` (PNG or SVG). The Microsoft Associate badge used below is already there.
2. In `credentials.json` → `certifications`, add:

```json
{
  "name": "Official Certification Name (CODE-123)",
  "issuer": "Microsoft",
  "logo": "/images/badges/microsoft-certified-associate.svg",
  "areas": ["Data engineering", "Generative AI"],
  "short": "CODE-123",
  "headline": true
}
```

`areas` are the rows it ticks in the "What the certifications cover" table. `short` + `headline: true` make it appear in the About
bio sentence. The certification count on Home updates by itself.

### Add a project (Projects page)

In `projects.json` → `items`:

```json
{
  "title": "Project Name",
  "summary": "One sentence on what it does.",
  "shows": "What it proves to a hiring manager, e.g. Forecasting for planning",
  "category": "Forecasting",
  "tags": ["Python", "Prophet"],
  "url": "https://github.com/Er-Devanshu/your-repo",
  "image": "",
  "cover": ""
}
```

- `category` must be one of the names in `categories`.
- The **first** project in the list is the big featured card.
- `cover` picks a built-in illustration (leave empty for a pattern); `image` can instead point to your own picture in
  `public/images/`.
- Add `"cv": true` to show the project in your CV too. The CV uses its `summary`, `tags` and link.
- Add `"hidden": true` to keep a project in the file but off the website and the CV.
- GitHub links show "View code"; Tableau Public links show "View live dashboard".

### Change a client-work card

`projects.json` → `caseStudies` (Home shows the first four, Projects shows all):

```json
{
  "title": "Transaction fraud detection",
  "company": "AIS",
  "year": "2021 – 2022",
  "problem": "Fraud was caught too late, after losses had already happened.",
  "tags": ["Python", "Spark", "Machine learning"],
  "result": { "value": "23%", "label": "lower fraud rate" },
  "scene": "fraud",
  "before": "Fraud caught after the losses",
  "after": "Detection models flag suspicious activity"
}
```

- `scene` is the picture visitors drag from before to after: `latency`, `merge`, `secure`, `forecast` or `fraud`. The
  pictures are illustrations, not client data.
- `before` and `after` are the short lines under the picture. Both are needed when there is a `scene`.
- `company` must be one of your jobs in `experience.json`, and the number in `result` must be in that job too.
- The first four are the cards on Home. `art` picks the picture: `mountain`, `building`, `laptop` or `wave`. `accent` is the
  part of the title shown in orange, copied word for word. Each card opens the same project on the Projects page.
- Client names are never shown.

### Change a professional skill

`about.json` → `softSkills` → `items`: `name`, `use` (one line starting with "I"), `proof` (a short fact from your work) and
`icon`, the picture in the hexagon: `users`, `handshake`, `layers`, `rocket`, `gear`, `graduation`, `laptop`, `presentation`,
`mic`, `chart` or `award`.

### Change the journey

`about.json` → `journey` → `items`: `title`, `text` (one short line) and `icon` (same names as above). Four items fit best.
`{years}` and `{communities}` work in `text`. In `heading` (here and in `softSkills`), the words between two `*` are shown in
orange italics: `"A journey of *growth & impact*"`.

The About and Contact photos are cut out: replace them only with a picture that has a transparent background.

### Add a testimonial

`beyond.json` → `testimonials`: `name`, `role` (their designation), `quote` (their full words), `highlight` (an exact
phrase copied from the quote, which is underlined). Order in the file = order on the site. Longer quotes stay on screen
longer by themselves, and visitors can press Pause.

### Add a community

`beyond.json` → `communities`: `name`, `role`, `scope` (`"Gujarat"` or `"India"`), `url`, `text`, and `cover`
(an image in `public/images/covers/`, about 800 px wide WebP).

### Change the Home stats

`site.json` → `stats`. The Home strip shows three of them — years of experience, team size and certifications; the
other entries stay in the file but are kept off the strip. `value` is text like `"80+"`, or `"auto:years"` /
`"auto:certifications"` to calculate it. `icon` can be `briefcase`, `users`, `workflow`, `github`, `chart`, `award`,
`mic`, `pen`, `linkedin`, `mail`, `download`, `copy`, `check`, `arrow`, `external`, `dot`.

### Your CV updates itself

You don't edit the CV. It is rebuilt from these same files every time you push, in your resume's design, so it always
matches the website. There is no separate CV text:

- The **summary** is put together from your job title, the bio sentence with `{years}` in `about.json`, your current job's
  `summary`, your current roles in `beyond.json`, and the "Open to …" sentence and Contact `note` in `site.json`.
- A **result** appears as a sentence when it has a `cv` line in `experience.json`, e.g.
  `"cv": "Reduced the fraud rate by 23%."`. If the number is already in that job's `highlights`, leave `cv` out, or the CV
  would say it twice (the build checks this).
- A **project** appears when it has `"cv": true` in `projects.json`.
- The **communities** come from `beyond.json`.
- Your **email address** is printed in the CV on purpose, so recruiters can write to you.

### Change a photo

Replace the file in `public/images/` with the same name (or a new name and update the path in `site.json`). Each
portrait also has a `-640` phone version.

---

## Facts that update themselves

Type these in the intro of About, Experience or Beyond Code, the bio, the professional skills, a result's `cv` line, or the
Google titles and descriptions. Anywhere else the build stops, because visitors would see the `{word}` itself.

| Write | Shows | Comes from |
|---|---|---|
| `{years}` | years of experience (e.g. 8) | `careerStart` in `site.json` (2018-02-09) |
| `{role}` | current job title | the job ending in "Present" |
| `{company}` | current company (short) | same job |
| `{companies}` | number of companies | `experience.json` |
| `{certifications}` | list of certifications | `credentials.json` items with `"headline": true` |
| `{certCount}` | number of certifications | `credentials.json` |
| `{communities}` | number of communities | `beyond.json` |

Any other `{word}` also stops the build (so a typo can't appear on the site).

---

## Google titles and descriptions

`site.json` → `seo.pages`, one entry per page:

```json
"/about": { "title": "About Er. Devanshu Tayal, Senior Tech Lead – Data & AI", "description": "…" }
```

Keep titles under about 60 characters and descriptions under about 160. Every page needs its own. Placeholders work here too.
When you get Google Search Console or Bing verification codes, paste them into `seo.googleVerification` and
`seo.bingVerification`.

---

## Rules the build checks

- **Job dates:** exactly `"Jan 2022 – Jan 2026"` or `"Jul 2026 – Present"` (three-letter month, year), newest job first, no month
  that is still to come.
- **Links:** must start with `https://`, `/` (a page on this site, which must exist) or `mailto:`.
- **Images:** must be files in `public/images/`, written as `"/images/name.webp"`, and the file must exist.
- **Icons, `scene` and `cover`:** must be one of the names listed above (the full lists are in `src/lib/registry.js`).
- **Results:** each number is in the CV exactly once, in a `cv` line or in `highlights`.
- **Testimonials:** `highlight` must be word for word in the `quote`.
- **No doubles:** the same job, project, skill, community or certification can't be listed twice.

## JSON rules (common mistakes)

- Items are separated by commas, but the **last** item has **no** comma before `]` or `}`.
  - Wrong: `"cover": "",` followed by `}`
  - Right: `"cover": ""` followed by `}`
- Use straight double quotes `"`, not curly quotes `“ ”` (careful when pasting from Word).
- Every `{` needs a `}` and every `[` needs a `]`.
- To put a quote mark inside text, write `\"`.
- Don't rename the keys on the left (like `"title"`); only change the values.

## Checking that it went live

Open the **Actions** tab on github.com:

- **Yellow dot**: building (1–2 minutes).
- **Green check**: built and published. Refresh the site (Cmd+Shift+R).
- **Red X**: something failed and the live site was **not** changed.

Click the failed run → **build** → **Check content and build** to see the reason, for example:

```
✖ Content check failed (1):
  - projects.json items[6]: category "ML" is not in "categories" (AI & LLMs, Machine Learning, ...)
```

Fix the file and commit again; it re-runs automatically.
