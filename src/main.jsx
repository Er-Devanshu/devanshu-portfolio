import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { pageStamp } from "./lib/pageStamp";
// Self-hosted fonts (Latin subsets only): faster first paint, and no visitor data sent to Google.
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./styles/global.css";

// Routes load lazily, so the browser must not restore an old scroll position on top of them.
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

const root = document.getElementById("root");
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

if (!root.hasChildNodes()) {
  // `npm run dev`: the HTML is empty, so React draws everything.
  ReactDOM.createRoot(root).render(app);
} else {
  // Built site: the page is already in the HTML (scripts/prerender.mjs). Load this page's code first so the
  // "Loading page" fallback never replaces it, then attach React to it.
  // If the code can't be loaded, the HTML stays: readable, with working links.
  const { pathname, search } = window.location;
  App.preload(pathname).then(
    () => {
      if (root.dataset.stamp === pageStamp(pathname, search)) ReactDOM.hydrateRoot(root, app);
      else ReactDOM.createRoot(root).render(app);
    },
    (error) => console.error("This page's code could not be loaded.", error)
  );
}
