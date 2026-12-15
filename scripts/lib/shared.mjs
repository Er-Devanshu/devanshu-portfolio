// Helpers shared by the build scripts (prerender.mjs, build-cv.mjs) and vite.config.js. Node only.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

export { readableList } from "../../src/lib/derive.js";

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
// CONTENT_DIR lets the scripts run against a test copy of the content folder.
export const contentDir = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "src/content");
export const readContent = (file) => JSON.parse(readFileSync(path.join(contentDir, file), "utf8"));

// Text for HTML: & < > " escaped.
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The site's address without a trailing slash, from seo.json (the one place it is typed).
export const siteUrl = (seo) => String(seo.siteUrl).replace(/\/+$/, "");

// The date every date-based fact of a build is worked out from ({years}, job durations, the footer year, the CV).
// `vite build` picks it (today in seo.json timeZone, or BUILD_DATE=YYYY-MM-DD if set) and writes it to
// dist/.vite/build-date.txt, so the CV and prerender, which run afterwards, use the very same day.
export const BUILD_DATE_FILE = path.join(root, "dist/.vite/build-date.txt");
export function buildDate(seo, { fromDist = false } = {}) {
  if (process.env.BUILD_DATE) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(process.env.BUILD_DATE)) throw new Error(`BUILD_DATE must look like 2026-12-15 (found "${process.env.BUILD_DATE}")`);
    return process.env.BUILD_DATE;
  }
  if (fromDist && existsSync(BUILD_DATE_FILE)) return readFileSync(BUILD_DATE_FILE, "utf8").trim();
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: seo?.timeZone || "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
