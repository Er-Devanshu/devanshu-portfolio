[← Back to the main README](../README.md)

# `src/` — the React application

> **What happens here:** content goes in, React draws it, and the build saves each page as HTML.

Everything the visitor's browser runs comes from here. Vite bundles it into `dist/assets/` during `npm run build`.

## Entry points

| File | Role |
|---|---|
| `main.jsx` | Starts React. Imports the self-hosted fonts (Inter 400/500/600, Instrument Serif 400 + italic, IBM Plex Mono 400/500, Latin subsets only) and `styles/global.css`. On the built site the page is already in the HTML, so it loads that page's code and then attaches React to it ("hydration"); if the page's stamp no longer matches (`lib/pageStamp.js`) React draws it afresh. In `npm run dev` the HTML is empty and React draws everything. |
| `entry-server.jsx` | Used only during the build: `scripts/prerender.mjs` calls its `renderPage(url)` to turn each page into HTML. Never sent to the browser. |
| `App.jsx` | The pages and their addresses, from the `PAGES` list in `lib/registry.js`. Home loads immediately; every other page is **lazy-loaded** (its code downloads only when needed). `PreloadLinks` starts that download when a link is pointed at, touched or focused. If a page file can't be loaded while moving around the site (usually because a deploy replaced it), the address is loaded in full, so the visitor gets the current page instead of a blank one. `ErrorBoundary` keeps the header and footer if a page breaks. `RevealHandover` passes the scroll-reveal content of prerendered pages on to `useReveal`. Also `ScrollToTop`: on navigation it scrolls to the top (Back and Forward return to where you were), announces the new page title to screen readers (`#route-announcer`) and moves keyboard focus to the new page's `h1`. `Curtain` is the panel that lifts away when another page opens. |

### Routes (in `App.jsx`)

| Path | Page component |
|---|---|
| `/` | `pages/HomePage` |
| `/about` | `pages/AboutPage` |
| `/experience` | `pages/ExperiencePage` |
| `/projects` | `pages/ProjectsPage` |
| `/beyond` | `pages/BeyondPage` |
| `/credentials` | `pages/CredentialsPage` |
| `/contact` | `pages/ContactPage` |
| `/privacy` | `pages/PrivacyPage` |
| `*` | `pages/NotFoundPage` |

A route only shows in the menu if it is in `content/navigation.json` (Home is not: the logo links to it). Every route
needs an entry in `PAGES` in `lib/registry.js` and in `content/site.json` → `seo.pages`; the build
stops if one is missing.

## Folders

| Folder | What's inside | README |
|---|---|---|
| `content/` | **All editable text, numbers and links** (JSON) | [content/README.md](content/README.md) |
| `lib/` | Loads content, calculates automatic facts (years, current role…), decodes the email, stamps prerendered pages | [lib/README.md](lib/README.md) |
| `pages/` | One component + stylesheet per page | [pages/README.md](pages/README.md) |
| `components/` | Reusable pieces: header, footer, buttons, stats, case studies, testimonials, skills chart… | [components/README.md](components/README.md) |
| `layouts/` | The frame around every page (skip link, header, main, footer) | [layouts/README.md](layouts/README.md) |
| `hooks/` | Page title/SEO tags, scroll-reveal animation and a check for hydration | [hooks/README.md](hooks/README.md) |
| `styles/` | Design tokens, colours, typography, global rules | [styles/README.md](styles/README.md) |

## How data flows

```
content/*.json ──► lib/content.js (+ lib/derive.js) ──► pages/*.jsx ──► components/*
                         │
                         └─ fill("{role} at {company}") → "Senior Tech Lead – Data & AI at Aegis Soft Tech"
```

Pages never read JSON directly; they import from `lib/content.js`, which also exposes `fill()` for placeholders and
pre-computed values such as `siteRole`, `currentCompany` and `career`.

## Conventions

- **No hard-coded content** in components: if a visitor can read it, it should come from `content/`.
- **Each page has its own CSS file** next to it; shared styles live in `styles/`.
- **Same HTML on the build machine and in the browser**: the first render must not depend on the query string, the screen or random numbers (see `hooks/useHydrated.js`).
- **Class prefixes** keep styles from clashing: `home-`, `ab-` (About), `xp-` (Experience), `project-`, `community-`/`honour-` (Beyond), `cr-` (Credentials), `contact-`, `cs-`/`sc-` (case studies and their scenes), `sf-` (professional skills), `proof-` (stats), `voices-` (testimonials), `sk-` (skills chart), `next-step` (closing block).
- **Accessibility first**: real buttons and links, labelled controls, visible focus, `prefers-reduced-motion` respected.
- **No raw HTML from content** (`dangerouslySetInnerHTML` is never used), so content cannot inject script.
