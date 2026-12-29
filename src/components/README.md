[← Back to the main README](../../README.md)

# `src/components/` — reusable building blocks

> **What happens here:** the pieces that pages are assembled from.

## `layout/`

| Component | What it does |
|---|---|
| `Footer.jsx` / `.css` | DT logo, "© year Er. Devanshu Tayal", social icons (open in a new tab, each lighting up in its brand colour on hover) and an Email icon that uses `EmailLink` (no address in the page) |
| `NextStep.jsx` / `.css` | The closing "Let's talk" block with **Work with me** and **Download CV** (text from `site.json` → `contact`). `SiteLayout` renders it on the Home page only; Contact has its own "Let's talk" hero. |
| `ErrorBoundary.jsx` | If a page breaks while it is being drawn, shows "This page didn't load" with a reload button; header and footer stay. Opening another page clears it. |

## `navigation/`

| Component | What it does |
|---|---|
| `Header.jsx` / `.css` | Logo (the link to Home; on Home it scrolls to the top and is underlined), menu from `navigation.json`, Contact button, and the phone menu. While the phone menu is open, the page behind it is made `inert`; **Escape** closes it and returns focus to the menu button. Current page is underlined. |

## `ui/`

| Component | What it does | Used on |
|---|---|---|
| `Button.jsx` | Styled link button (`primary` / `secondary`) with optional left/right icon; uses `SmartLink` | Home, Contact, 404, `NextStep` |
| `SmartLink.jsx` | One link component for internal routes (React Router), external sites (new tab + `noopener`) and `mailto:` | Buttons, stats, footer |
| `Icon.jsx` | Maps names (`briefcase`, `users`, `workflow`, `github`, `chart`, `award`, `mic`, `pen`, `linkedin`, `mail`, `download`, `copy`, `check`, `arrow`, `external`, `handshake`, `layers`, `rocket`, `gear`, `graduation`, `laptop`, `presentation`, plus `dot`) to lucide icons; LinkedIn and GitHub marks are drawn inline. The content validator reads this map to check `icon` values. | Everywhere |
| `CountUp.jsx` | Counts a number like "600+", "35%+" or "$200K" up from zero the first time it scrolls into view. The real final value is always the page text (for screen readers, copy/paste, search and ATS tools); the moving figure is drawn over it with CSS and removed when finished. Only animates in a visible tab, has a safety timeout, and is skipped with reduced motion. | Home stats, case studies, Experience results |
| `ProofRail.jsx` / `.css` | The three headline stats under the Home hero (years, team size, certifications): big orange number + icon + label, links to their page; an accent line draws across a stat on hover. One row on every width. Per-project result numbers are not repeated here — they headline the Selected work cards instead. | Home |
| `WorkCards.jsx` / `.css` | "Selected work" on Home: four cards with a picture (`public/images/work`), alternating dark and ivory, each linking to its project at `/projects#…`. Holds the map of pictures and of tag icons. | Home |
| `CaseStudies.jsx` / `.css` | Client-work cards: a picture with a **before/after slider**, then company · year, title, problem, counting result and tools. The picture plays once from before to after when it scrolls into view; after that the slider (mouse, touch or arrow keys) decides. Without JavaScript or with reduced motion it starts at "after". | Home (first four), Projects (all) |
| `CaseScenes.jsx` | The pictures in those cards: `latency`, `merge`, `secure`, `forecast`, `fraud`, chosen by `scene` in `projects.json`. Illustrations, not client data. The content validator reads the names from this file. | `CaseStudies` |
| `ProjectCover.jsx` / `.css` | Cover illustration for a project: an authored drawing (`ProjectCovers.jsx`) chosen by the project's `cover` key, otherwise a generated pattern for its category | Projects |
| `ProjectCovers.jsx` | The hand-drawn SVG cover illustrations (DataPilot, forecasting, fraud, churn, tickets, reviews, chatbot arena, dashboards, …) | `ProjectCover` |
| `Testimonials.jsx` / `.css` | Full recommendations with name and designation. Every quote sits in the same grid cell so the section never changes height. Each quote stays long enough to read (about 0.3 s per word, at least 12 s), shown by a progress line under the active name (the line's CSS animation *is* the timer). It waits off screen, while the mouse is over the quote and while keyboard focus is on the names; it stops when a person is chosen or **Pause** is pressed, and **Play** starts it again. With reduced motion it never rotates and has no button. Arrow keys / Home / End move between people; a hidden hint tells screen-reader users how rotation works. Long quotes get a smaller size; the key phrase is underlined in orange. | Home |
| `SkillsSunburst.jsx` / `.css` | Interactive ring chart of skill groups and tools; hover, click or arrow keys show what each tool is for, and click or Enter pins it. Below 720 px it becomes grouped buttons that open the same line. Both versions are in the HTML and CSS shows one, so the prerendered page fits every screen. | About |
| `SkillCards.jsx` / `.css` | Professional skills: six coloured panels on the ivory band; panels with a `figure` are wide and show it very large. | About |
| `CoverageMap.jsx` / `.css` | "What they cover": certifications on the left, topics on the right, a ribbon for every link. Picking either side lights up its ribbons. Positions come from the number of entries, so it grows with the content | Credentials |
| `Journey.jsx` / `.css` | Timeline from `about.json` → `journey`: a staircase on an orange band, each step taller than the last and rising once when scrolled to; stacked steps below 900px. Complete without JavaScript or with reduced motion. | About |
| `SectionTitle.jsx` / `.css` | Small label and large heading; words between two `*` are orange italics. | SkillCards, Journey, HelpCards |
| `Architecture.jsx`, `ArchitectureDialog.jsx` / `.css` | Panel with a simplified architecture diagram, the problem, what I did and the result of a client project (`projects.json` → `caseStudies[].architecture`, `did`). The card grows into it; Esc, the close button or a click outside closes it. Left to right on wide screens, top to bottom on phones. | Projects (`CaseStudies`) |
| `SignalField.jsx` / `.css` | The moving field of data points behind the hero. It reacts to the mouse, has a pause button, and stands still with reduced motion | Home |
| `Letters.jsx` | Page titles whose letters rise into place (CSS in `styles/motion.css`) | All pages except Contact |
| `CvButton.jsx` | "Download CV (PDF)" button; rendered only when `site.json` → `cv` is set (Vite sets `__HAS_CV__`). The PDF is made by the build, or on request in `npm run dev` | Home, Contact, `NextStep` |
| `EmailLink.jsx` | A link that opens `mailto:` only when clicked, so the address is never in the page for bots to harvest. Without JavaScript it goes to `/contact`. | Footer, Contact |

## `contact/`

| Component | What it does |
|---|---|
| `HelpCards.jsx` / `.css` | "What I can help with": five big cards (`site.json` → `contact.help`), three and two per row on wide screens, always filling the width. Each has one very large icon cut off by the corner; on hover orange spreads from that corner and the icon moves. The cards are not links. |

## Conventions

- Components never contain content text that belongs in `src/content/`.
- Links that open a new tab always add `rel="noopener noreferrer"` and a hidden "(opens in a new tab)".
- Decorative graphics are `aria-hidden`; interactive ones have labels and keyboard support.
