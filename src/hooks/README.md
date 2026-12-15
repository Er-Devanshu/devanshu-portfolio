# `src/hooks/` — small reusable behaviours

| Hook | What it does | Used by |
|---|---|---|
| `usePageTitle(title, { noindex })` | Sets the browser tab title, meta description, canonical link and Open Graph/Twitter title and description when a page opens in the browser. Reads the same `site.json` → `seo.pages` data the build uses (placeholders filled, descriptions cut to 155 characters), so what the browser shows always matches the prerendered HTML. `noindex: true` is used by the 404 page. | Every page |
| `useReveal(deps)` | Watches every element with the class `reveal` and adds `is-visible` when it scrolls into view, which fades/slides it in (CSS in `styles/global.css`). With reduced motion turned on, elements are simply visible. In the prerendered HTML they are visible too, until `App.jsx` hands them over once the page is interactive. | Home, Beyond |
| `useHydrated()` | `false` during the build and for the first render of a prerendered page, `true` from then on. Use it for anything the prerendered HTML cannot know, such as the query string. | Projects (the `?category=` filter) |

`usePageTitle` and `useReveal` only touch the page in the browser; they do nothing during the build.
