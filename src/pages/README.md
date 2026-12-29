[← Back to the main README](../../README.md)

# `src/pages/` — one file per page

> **What happens here:** each address on the site maps to one file in this folder.

Each page is a React component (`*.jsx`) with its own stylesheet (`*.css`). Pages read content only through
`src/lib/content.js` and call `usePageTitle()` so the browser title and share tags match the prerendered HTML.
Every page except Home is lazy-loaded by `App.jsx`, and every page is also turned into HTML at build time
(`scripts/prerender.mjs`). Only the Home page ends with the `NextStep` block; Contact has its own "Let's talk" hero and the other pages do not repeat it.

| Page | Route | Sections (top to bottom) | Content source |
|---|---|---|---|
| `HomePage` | `/` | Hero: animated points, name (the `h1`), role, the large sentence (`statement`), tagline, buttons **Work with me** (→ Contact), **View my work** (→ Projects), **Download CV** (only if `site.json` → `cv` is set), portrait. On phones the portrait comes first, then the name, role and buttons. **Stats** (`ProofRail`): three numbers with icons (years, team size, certifications), one row. **Selected work** (`WorkCards`): the first four client projects, each with a before/after slider and a counting result ($200K, 600+, 50%, 20%). **Testimonials**. | `site.json`, `projects.json` → `caseStudies`, `beyond.json` → `testimonials` |
| `AboutPage` | `/about` | Two panels on ivory: the cut-out portrait on a cool ground, and the headline with the bio, first paragraph large; **How I got here** (`Journey`); tools (`SkillsSunburst`); professional skills (`SkillCards`) | `about.json` |
| `ExperiencePage` | `/experience` | Poster title; the career as a timeline chart, one row per job with its bar on the real months, linking to the job; then one band per role, latest first (ivory): the years stay in view at the left, with title, summary, counting results and bullets beside them. | `experience.json` |
| `ProjectsPage` | `/projects` | Intro; filter pills with counts (only categories that have visible projects; the choice is kept in the URL, e.g. `?category=NLP`, and the cards slide into place again when it changes); **project cards** all the same size, three per row on wide screens, each with a category colour, cover illustration, summary, **"What it shows"**, tool chips and "View code" / "View live dashboard"; client projects (no link) show "Client project · Analytix · period" instead and don't lift on hover. A soft light follows the pointer across each card. Practice datasets are folded under the grid. Above it, **Selected work** shows all client case studies with their before/after sliders and a **View the architecture** button (`ArchitectureDialog`), whatever filter is chosen. | `projects.json` → `items` (skips `hidden: true`), `caseStudies` |
| `BeyondPage` | `/beyond` | **Groups I lead**: cards with a cover, all cropped to the same 2:1 frame, role, scope, text and a host-aware link; **Roles & recognition**: three ivory columns with a drawn emblem | `beyond.json` |
| `CredentialsPage` | `/credentials` | Hero with the **badge shelf** (the official badges with their short names, up to seven per row at alternating heights, three per row on phones, each lifts on hover; no external links); **Education** (degree as the heading); **What they cover** (`CoverageMap`): an interactive map with ribbons from each certification to its topics; picking either side lights up the links | `credentials.json` |
| `PrivacyPage` | `/privacy` | What the site collects (nothing itself), hosting logs, messages and outside links; linked from the footer. Update it if analytics or a form is ever added | in the file |
| `ContactPage` | `/contact` | A flat, warm sand ground with layers that follow the mouse (`useDepth`): a giant "Let's talk" and the cut-out portrait in front of it, in the middle; text at the left, **Email me** and **LinkedIn** in one row, the other profiles under them, then **Download CV**, at the right (all below the portrait on phones). Then **What I can help with**: five big cards on a light ground, each with one very large icon cut off by the corner; orange spreads over a card on hover (`HelpCards`) | `site.json` |
| `NotFoundPage` | anything else | "Page not found", Back to home, quick links to About / Experience / Projects / Beyond Code / Credentials / Contact. Marked `noindex`. | — |

## Notes

- Inline `style` attributes are used mostly for CSS variables (e.g. `--tint`, `--i`) and are allowed by the site's
  Content-Security-Policy (`style-src 'unsafe-inline'`); scripts stay `self`-only.
- Each CSS file uses its own class prefix to avoid clashes (`home-`, `ab-`, `xp-`, `project-`, `honour-` /
  `community-`, `cr-`, `contact-`).
- Every animation has a `prefers-reduced-motion` fallback.
