// Builds the CV PDF from the website content, so the CV always says what the site says.
// Runs after `vite build` (before prerender). Output: dist/<site.cv>, e.g. dist/cv/Devanshu-Tayal-CV.pdf
//   --out=<file>   write the PDF somewhere else (the dev server uses this, see vite.config.js)
//   CONTENT_DIR    read another copy of the content folder (for testing)
//
// Only text that a page of the site shows may go in the CV. What comes from where:
//   header      site.json (name, location, email, LinkedIn/GitHub from socials)
//   summary     put together from site.json (role, contact note with the availability), the career sentence in the
//               about.json bio, the current role's summary in experience.json and beyond.json achievements
//   skills      about.json skill groups and softSkills
//   experience  experience.json (title, company, dates, bullets, and results via impact[].cv)
//   projects    projects.json items marked "cv": true (summary, tags, link)
//   education   credentials.json education + certifications
//   leadership  beyond.json achievements + communities
// impact[].cv is the one CV-only wording: a result (value + label on the Experience page) as a sentence.
// scripts/validate-content.mjs checks that it says nothing the site doesn't.
//
// The PDF is printed by headless Chrome (installed on GitHub's build machines and on most computers).
// Set CHROME_PATH if Chrome is somewhere unusual.
// A host without Chrome (Hostinger's own build) publishes the copy kept in public/ instead, which Vite has already
// put in dist/. Refresh that copy with `npm run build:cv:copy` after changing the content, and commit it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { PDFDocument } from "pdf-lib";
import { currentRole, dateFromISO, makeFill, officialCertName, resolveRole } from "../src/lib/derive.js";
import { buildDate, esc, readableList, readContent as read, root, siteUrl } from "./lib/shared.mjs";

const outArg = process.argv.find((a) => a.startsWith("--out="))?.slice("--out=".length);
const site = read("site.json");
const seo = read("seo.json");
const about = read("about.json");
const experience = read("experience.json");
const projects = read("projects.json");
const beyond = read("beyond.json");
const credentials = read("credentials.json");
// Same day as the website of this build ({years} and so on), see scripts/lib/shared.mjs.
const fill = makeFill({ site, experience, credentials, beyond }, dateFromISO(buildDate(seo, { fromDist: !outArg })));

if (!site.cv) {
  console.log("• CV skipped (site.json has no \"cv\" path)");
  process.exit(0);
}

// Dates stay on one line and read "Feb 2026 – Present".
const dates = (s) => esc(s).replace(/ /g, "&nbsp;");
const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const social = (icon) => site.socials.find((s) => s.icon === icon);
const font = (file) => pathToFileURL(path.join(root, "node_modules/@fontsource/charis-sil/files", file)).href;

const ICONS = {
  pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/>',
  mail: '<path d="M2 5h20v14H2V5Zm2 2v.5l8 5 8-5V7l-8 5-8-5Z"/>',
  linkedin: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>',
  github: '<path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.03c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3"/>',
  web: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8ZM12 4c.8 1.1 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.9 1.9-4ZM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3Zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16Zm3-8h-3a8 8 0 0 1 4.4-3.6A15.7 15.7 0 0 0 8.1 8ZM12 20c-.8-1.1-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.9-1.9 4Zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4Zm.2 5.6a15.7 15.7 0 0 0 1.4-3.6h3a8 8 0 0 1-4.4 3.6Zm1.8-5.6a16 16 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4Z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor">${ICONS[name]}</g></svg>`;

// ---------- sections ----------
// The site speaks in the first person, a CV doesn't: "I teach …" becomes "Teach …", "our clients" becomes "clients".
const cvVoice = (s) => fill(s)
  .replace(/(^|[.!?,;]\s+|\band\s+)I(?:['’](?:m|ve|ll|d))?\s+/g, "$1")
  .replace(/\b(?:our|my)\s+/gi, "")
  .replace(/(^|[.!?]\s+)([a-z])/g, (_, before, c) => before + c.toUpperCase());
const t = (s) => {
  const text = cvVoice(s);
  if (/\b(I|we|We|us|me|mine|ours)\b/.test(text)) console.warn(`• CV: this still reads in the first person, consider rewording it: "${text}"`);
  return esc(text);
};
const sentences = (s) => String(s || "").split(/(?<=[.!?])\s+(?=[A-Z{])/).filter(Boolean);

// ---------- summary ----------
// Who and how long, what was built, the current team, recognition, availability: each from the site's own words.
const careerSentence = about.bio.flatMap(sentences).find((x) => x.includes("{years}")) || "";
// "With {years}+ years in travel and banking, I've shipped …" -> "<role> with {years}+ years in travel and banking. Shipped …"
const [, career, shipped] = careerSentence.match(/^(?:Over|With) (\{years\}\+? years\b.*?), (I\b.+)$/) || [];
const recognition = (beyond.achievements || [])
  .filter((a) => a.years?.length || /present\s*$/i.test(a.period))
  .map((a) => (a.title.includes(a.issuer) ? a.title : `${a.title} at ${a.issuer}`))
  .sort((a, b) => b.includes(" at ") - a.includes(" at "));
const city = (site.location || "").split(",")[0].trim();
const summary = [
  `${resolveRole(site, experience)} with ${career || "{years}+ years of experience"}.`,
  shipped || careerSentence,
  currentRole(experience)?.summary,
  recognition.length && `${readableList(recognition)}.`,
  // Availability and ways of working: the Contact note ("Open to …", "Remote, hybrid …"). The location is in the header.
  ...sentences(site.contact?.note).filter((x) => !city || !x.includes(city)),
].filter(Boolean).map(t).join(" ");

const timezone = (site.contact?.note?.match(/\([A-Z]{2,5}\)/) || [""])[0]; // "(IST)"
const contact = [
  site.location && `${icon("pin")}${esc(`${site.location} ${timezone}`.trim())}`,
  site.email && `${icon("mail")}<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`,
  social("linkedin") && `${icon("linkedin")}<a href="${esc(social("linkedin").url)}">${esc(host(social("linkedin").url))}</a>`,
  social("github") && `${icon("github")}<a href="${esc(social("github").url)}">${esc(host(social("github").url))}</a>`,
  `${icon("web")}<a href="${esc(siteUrl(seo))}">${esc(host(siteUrl(seo)))}</a>`,
].filter(Boolean).join('<span class="sep">—</span>');

const skills = about.skills.groups
  .map((g) => `<li><b>${esc(g.group)}:</b> ${g.items.map((i) => esc(i.name)).join(", ")}</li>`)
  .join("");

// Professional skills from about.json → softSkills.
const soft = (about.softSkills?.items || [])
  .map((x) => `<li><b>${esc(x.name.charAt(0).toUpperCase() + x.name.slice(1))}</b> — ${t(x.use)}</li>`)
  .join("");

// Results: each impact can carry a "cv" sentence, so numbers appear in the CV as plain statements.
const results = (r) => (r.impact || []).filter((m) => m.cv).map((m) => `<li>${t(m.cv)}</li>`).join("");
const roles = experience.roles
  .map((r) => `
  <div class="block">
    <div class="head"><span>${esc(r.company)}</span><span>${dates(r.period)}</span></div>
    <div class="sub">${esc(r.role)}</div>
    <ul>${r.highlights.map((h) => `<li>${t(h)}</li>`).join("")}${results(r)}</ul>
  </div>`)
  .join("");

// Projects marked "cv": true, in the words of their card on the Projects page.
const link = (url) => `<a href="${esc(url)}">${esc(host(url))}</a>`;
const projectBlocks = projects.items
  .filter((p) => p.cv && !p.hidden)
  .map((p) => `
  <div class="block">
    <div class="head"><span>${esc(p.title)} – ${esc(p.client || "Side project")}</span>${p.period ? `<span>${dates(p.period)}</span>` : ""}</div>
    <ul><li>${t(p.summary)}</li>${p.tags?.length ? `<li>Built with ${esc(readableList(p.tags))}.</li>` : ""}${p.url ? `<li>${/github\.com/.test(p.url) ? "Code" : "Link"}: ${link(p.url)}</li>` : ""}</ul>
  </div>`)
  .join("");

const education = credentials.education
  .map((e) => `<div class="head"><span>${esc(e.institution)}</span></div><div class="subrow"><span>${esc(e.degree)}</span><span>${esc(e.period)}</span></div>`)
  .join("");
// Official naming per issuer (the site shows the short names next to the badges).
const certs = credentials.certifications.map((c) => `<li>${esc(officialCertName(c))}</li>`).join("");

// "Tableau Ambassador – Tableau" says it twice, so the issuer is left out when the title has it. An honour with
// its years in the heading needs no line repeating them.
const honours = (beyond.achievements || [])
  .map((a) => `
  <div class="block">
    <div class="head"><span>${esc(a.title.includes(a.issuer) ? a.title : `${a.title} – ${a.issuer}`)}</span><span>${dates(a.years?.length ? a.years.join(", ") : a.period)}</span></div>
    ${a.text && !a.years?.length ? `<ul><li>${t(a.text)}</li></ul>` : ""}
  </div>`)
  .join("");
// Communities, one block per role, one line per area ("India: …", "Gujarat: …").
const groupBy = (items, key) => [...new Set(items.map(key))].map((k) => [k, items.filter((x) => key(x) === k)]);
const communities = groupBy(beyond.communities || [], (c) => c.role)
  .map(([role, group]) => `
  <div class="block">
    <div class="head"><span>${esc(role)} – ${group.length} data and AI ${group.length === 1 ? "community" : "communities"}</span></div>
    <ul>${groupBy(group, (c) => c.scope || "").map(([scope, list]) => `<li>${scope ? `${esc(scope)}: ` : ""}${list
      .map((c) => (c.url ? `<a href="${esc(c.url)}">${esc(c.name)}</a>` : esc(c.name))).join(", ")}</li>`).join("")}</ul>
  </div>`)
  .join("");

const title = `${site.name} – CV`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  @font-face { font-family: "CV Serif"; font-weight: 400; src: url("${font("charis-sil-latin-400-normal.woff2")}"); }
  @font-face { font-family: "CV Serif"; font-weight: 400; font-style: italic; src: url("${font("charis-sil-latin-400-italic.woff2")}"); }
  @font-face { font-family: "CV Serif"; font-weight: 700; src: url("${font("charis-sil-latin-700-normal.woff2")}"); }
  @font-face { font-family: "CV Serif"; font-weight: 700; font-style: italic; src: url("${font("charis-sil-latin-700-italic.woff2")}"); }
  @page { size: Letter; margin: 0.38in 0.5in; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "CV Serif", Charter, Georgia, serif; font-size: 9.6pt; line-height: 1.2; color: #000; }
  a { color: inherit; text-decoration: none; }
  h1 { margin: 0 0 4pt; text-align: center; font-weight: 400; font-size: 26pt; color: #316c56; }
  .contact { margin: 0; padding: 2.5pt 0; border-top: 0.6pt solid #a6823f; border-bottom: 0.6pt solid #a6823f; text-align: center; font-size: 8.4pt; white-space: nowrap; }
  .contact svg { width: 8pt; height: 8pt; vertical-align: -1pt; margin-right: 2pt; }
  .sep { margin: 0 4pt; }
  h2 { margin: 7pt 0 4pt; padding-bottom: 1.5pt; border-bottom: 0.6pt solid #a6823f; font-size: 12.5pt; color: #316c56; break-after: avoid; }
  .summary { margin: 6pt 0 0; }
  .summary b { font-size: 12.5pt; color: #316c56; }
  .summary .dash { color: #a6823f; margin: 0 3pt; }
  ul { margin: 0; padding-left: 9pt; list-style: "–  "; }
  li { margin: 0 0 1pt; }
  .indent { padding-left: 17pt; }
  .block { padding-left: 8pt; margin-bottom: 3pt; break-inside: avoid; }
  .head { display: flex; justify-content: space-between; gap: 12pt; font-weight: 700; break-after: avoid; }
  .sub, .subrow { font-style: italic; }
  .subrow { display: flex; justify-content: space-between; }
</style></head>
<body>
  <h1>${esc(site.name)}</h1>
  <p class="contact">${contact}</p>
  <p class="summary"><b>Summary</b> <span class="dash">—</span> ${summary}</p>
  <h2>Technical Skills</h2>
  <ul class="indent">${skills}</ul>
  ${soft ? `<h2>Professional Skills</h2><ul class="indent">${soft}</ul>` : ""}
  <h2>Experience</h2>${roles}
  ${projectBlocks ? `<h2>Projects</h2>${projectBlocks}` : ""}
  <h2>Education</h2>
  <div class="block">${education}</div>
  <div class="block"><div class="head"><span>Certifications</span></div><ul>${certs}</ul></div>
  <h2>Leadership &amp; Community</h2>${honours}${communities}
</body></html>`;

// ---------- print with headless Chrome ----------
function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ].filter(Boolean);
  return candidates.find((c) => existsSync(c));
}

const chrome = findChrome();
if (!chrome) {
  if (!outArg && existsSync(path.join(root, "dist", site.cv))) {
    console.warn("• Chrome was not found, so the CV kept in public/ is published as it is (npm run build:cv:copy refreshes it).");
    process.exit(0);
  }
  console.error("✖ CV not built: Google Chrome or Chromium was not found. Install Chrome or set CHROME_PATH.");
  process.exit(1);
}

const work = mkdtempSync(path.join(tmpdir(), "cv-"));
try {
  const htmlFile = path.join(work, "cv.html");
  const rawPdf = path.join(work, "cv.pdf");
  writeFileSync(htmlFile, html);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", ...(process.env.CI ? ["--no-sandbox"] : []), "--no-pdf-header-footer",
    `--user-data-dir=${path.join(work, "profile")}`, `--print-to-pdf=${rawPdf}`, pathToFileURL(htmlFile).href,
  ], { stdio: "ignore", timeout: 120000 });
  if (!existsSync(rawPdf)) throw new Error("Chrome ran but did not print a PDF.");

  // Document properties shown by search engines, PDF viewers and ATS tools.
  const pdf = await PDFDocument.load(readFileSync(rawPdf));
  pdf.setTitle(title);
  pdf.setAuthor(site.name);
  pdf.setSubject(`${resolveRole(site, experience)} – CV`);
  pdf.setKeywords([[...about.skills.groups.flatMap((g) => g.items.map((i) => i.name)), city].filter(Boolean).join(", ")]);
  pdf.setCreator(host(siteUrl(seo)));
  pdf.setProducer(host(siteUrl(seo)));

  const out = outArg ? path.resolve(outArg) : path.join(root, "dist", site.cv.replace(/^\//, ""));
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, await pdf.save());
  const pages = pdf.getPageCount();
  console.log(`✓ CV built from the site content → ${path.relative(root, out)} (${pages} ${pages === 1 ? "page" : "pages"})`);
  if (pages > 2) console.warn("• The CV is longer than 2 pages. Shorten some bullets, or take \"cv\": true off a project.");
} catch (e) {
  console.error(`✖ CV not built: ${e.message}\n  Chrome used: ${chrome}`);
  process.exitCode = 1;
} finally {
  // Always clean up the temporary folder, even if Chrome fails.
  rmSync(work, { recursive: true, force: true });
}
