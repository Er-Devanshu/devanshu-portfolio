# `src/pages/` — one file per page

Each page is a React component (`*.jsx`) with its own stylesheet (`*.css`). Pages read content only through
`src/lib/content.js` and call `usePageTitle()` so the browser title and share tags match the prerendered HTML.
Every page except Home is lazy-loaded by `App.jsx`, and every page is also turned into HTML at build time
(`scripts/prerender.mjs`). Only the Home page ends with the `NextStep` block; Contact has its own "Let's talk" hero and the other pages do not repeat it.

| Page | Route | Sections (top to bottom) | Content source |
|---|---|---|---|
| `HomePage` | `/` | Hero: animated signal line, "Er. Devanshu / Tayal", "Senior Tech Lead – Data & AI at Aegis Soft Tech", tagline, buttons **Work with me** (→ Contact), **View my work** (→ Projects), **Download CV** (only if `site.json` → `cv` is set), portrait. On phones the name, role and buttons come first and the portrait follows. **Stats** (`ProofRail`): three numbers with icons (years, team size, certifications), one row. **Selected work** (`WorkCards`): the first four client projects, each with a before/after slider and a counting result ($200K, 600+, 50%, 20%). **Testimonials**. | `site.json`, `projects.json` → `caseStudies`, `beyond.json` → `testimonials` |
| `AboutPage` | `/about` | Hero with intro and speaking photo; bio paragraphs (placeholders filled); Background and Skills side by side, with the interactive `SkillsSunburst`; **Professional skills** (`SkillCards`); **My journey** (`Journey` timeline); signature beside the photo (`Signature`) | `about.json` |
| `ExperiencePage` | `/experience` | Intro; one entry per role: large year span (orange for the current role), title, company / dates / duration, summary, results that count up (big number with its label under it, no arrows; label before value for screen readers), bullets. Lines appear only between roles. | `experience.json` |
| `ProjectsPage` | `/projects` | Intro; filter pills with counts (only categories that have visible projects; the choice is kept in the URL, e.g. `?category=NLP`, and the cards slide into place again when it changes); **featured card** (first project, full width, cover beside text); **project cards** two per row, each with a category colour, cover illustration, summary, **"What it shows"**, tool chips and "View code" / "View live dashboard"; client projects (no link) show "Client project · Analytix · period" instead and don't lift on hover. A soft light follows the pointer across each card. Below the grid, **Selected work** shows all client case studies with their before/after sliders, whatever filter is chosen. | `projects.json` → `items` (skips `hidden: true`), `caseStudies` |
| `BeyondPage` | `/beyond` | **Roles & recognition**: Tableau Ambassador (year chips), Guest Faculty BITS Pilani, Technical Book Reviewer (Packt) — each with a drawn emblem (laurel, lectern or book); **Communities**: full-colour cover cards with role, scope chip, text and a host-aware link ("Join on Meetup", "Follow on LinkedIn", "Join on Fabric Community", "Visit group") | `beyond.json` |
| `CredentialsPage` | `/credentials` | Hero with the **badge shelf** (five official badges with their short names, alternating heights, each lifts on hover; no external links); **Education** (degree as the heading); **What the certifications cover** table (desktop) / list with area chips (phones) | `credentials.json` |
| `ContactPage` | `/contact` | Animated signal line, "Let's *talk*", availability line, location note, **Message on LinkedIn**, **Email me** (opens the mail app on click), **Download CV**, then **Copy email** (shows the address only if the browser blocks copying) and other profiles, portrait (below the text on phones) | `site.json` |
| `NotFoundPage` | anything else | "Page not found", Back to home, quick links to About / Experience / Projects / Beyond Code / Credentials / Contact. Marked `noindex`. | — |

## Notes

- Inline `style` attributes are used mostly for CSS variables (e.g. `--tint`, `--i`) and are allowed by the site's
  Content-Security-Policy (`style-src 'unsafe-inline'`); scripts stay `self`-only.
- Each CSS file uses its own class prefix to avoid clashes (`home-`, `ab-`, `xp-`, `project-`, `honour-` /
  `community-`, `cr-`, `contact-`).
- Every animation has a `prefers-reduced-motion` fallback.
