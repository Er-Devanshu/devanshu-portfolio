import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { fill, plainName, site, SITE_URL } from "../lib/content";
import { metaDescription } from "../lib/derive";

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    const [, key, name] = selector.match(/\[(\w+)="([^"]+)"\]/);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

// Sets the tab title, description, canonical URL and share tags for the current page.
// Titles/descriptions come from site.seo.pages (the same data the build uses to write
// a static HTML file per page, so crawlers that don't run JavaScript see them too).
// Pass { noindex: true } for pages search engines should skip (the 404 page).
export default function usePageTitle(title, { noindex = false } = {}) {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname === "/" ? "/" : pathname.replace(/\/$/, "");
    const page = site.seo.pages?.[path];
    // Same texts as the prerendered HTML (scripts/prerender.mjs), including the cut to 155 characters.
    const full = fill(page?.title || (title ? `${title} — ${plainName}` : site.seo.title));
    const description = metaDescription(fill(page?.description || site.seo.description));
    const url = SITE_URL + path;
    document.title = full;
    setMeta('meta[name="description"]', "content", description);
    if (noindex) {
      // An unknown address has no canonical version (same as the prerendered 404.html).
      document.head.querySelectorAll('link[rel="canonical"], meta[property="og:url"]').forEach((el) => el.remove());
    } else {
      setMeta('link[rel="canonical"]', "href", url);
      setMeta('meta[property="og:url"]', "content", url);
    }
    setMeta('meta[property="og:title"]', "content", full);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[name="twitter:title"]', "content", full);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="robots"]', "content", noindex ? "noindex, follow" : "index, follow");
  }, [title, pathname, noindex]);
}
