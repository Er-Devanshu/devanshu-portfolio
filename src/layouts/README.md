[← Back to the main README](../../README.md)

# `src/layouts/` — the frame around every page

> **What happens here:** the header, footer and skip link wrap whichever page is open.

`SiteLayout.jsx` wraps every route (see `App.jsx`):

```
<div class="app-shell">
  "Skip to content" link   → jumps keyboard users straight to the page content
  <Header />               → logo (link to Home), menu, Contact button (components/navigation)
  <main id="main-content"> → the current page (App.jsx wraps it in ErrorBoundary and Suspense)
    <NextStep />           → closing "Let's talk" block, Home page only (components/layout)
  <Footer />               → logo, © year and name, social icons, Email link (components/layout)
  #route-announcer         → hidden live region; App.jsx writes the new page title here on navigation
</div>
```

There are no visual styles in this folder; the frame's styles are in `styles/global.css` and the header/footer CSS.
