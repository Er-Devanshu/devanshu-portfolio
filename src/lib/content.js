// Single entry point for all editable content. Edit the JSON files in src/content/.
import site from "../content/site.json";
import about from "../content/about.json";
import experience from "../content/experience.json";
import projects from "../content/projects.json";
import beyond from "../content/beyond.json";
import credentials from "../content/credentials.json";
import navigation from "../content/navigation.json";

import seo from "../content/seo.json";

import { dateFromISO, makeFill, resolveRole, splitHonorific, yearsSince } from "./derive";

/* global __BUILD_DATE__, __SITE_URL__ */
// The day the site was built (vite.config.js). Every date-based fact ({years}, job durations, the footer year) is
// worked out from it, never from the visitor's clock, so the prerendered HTML and the browser always show the same.
export const buildDate = dateFromISO(__BUILD_DATE__);
export const buildYear = buildDate.getFullYear();

// The site's address, typed once in seo.json, e.g. "https://www.devanshutayal.com" (no trailing slash).
export const SITE_URL = __SITE_URL__;

// "Devanshu Tayal" without "Er.", for labels (aria-label, tab titles of system pages).
export const plainName = splitHonorific(site.name).name;

// Fills placeholders like {years}, {role}, {company}, {certifications} in content text.
// The full list is at the top of src/lib/derive.js.
export const fill = makeFill({ site, experience, credentials, beyond }, buildDate);

// Job title shown in the hero: typed in site.json, or "auto:role" for the current job.
export const siteRole = resolveRole(site, experience);

// Company of the current role, short form ("Aegis Soft Tech").
export const currentCompany = fill("{company}");

// Stats can be computed instead of typed:
//   "auto:years"          -> full years since site.careerStart, e.g. "8+"
//   "auto:certifications" -> number of entries in credentials.json certifications
export function statValue(value) {
  if (value === "auto:years") return `${yearsSince(site.careerStart, buildDate)}+`;
  if (value === "auto:certifications") return String(credentials.certifications.length);
  return value;
}

// Responsive portrait: full image (1199px wide), plus a 960px version (same name ending in -960) and the optional
// ~640px version for phones. Phones (slot about 82vw, 2-3x screens) then pick 640 or 960, never 1199.
export const PORTRAIT_SIZES = "(max-width: 899px) 82vw, 560px";
export const portraitSrcSet = (full, small) => {
  const mid = String(full).replace(/(\.\w+)$/, "-960$1");
  return [small && `${small} 640w`, `${mid} 960w`, `${full} 1199w`].filter(Boolean).join(", ");
};

export const isExternal = (url) => /^(https?:|mailto:)/.test(url);

export { site, seo, about, experience, projects, beyond, credentials, navigation };
