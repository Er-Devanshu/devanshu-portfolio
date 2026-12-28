// Checks every JSON content file before a build, so a typo never ships.
// Run: npm run check:content (also runs automatically before `npm run build`).
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";
import { META_DESCRIPTION_MAX, PLACEHOLDERS as PLACEHOLDER_NAMES } from "../src/lib/derive.js";
import { ART_NAMES, COVER_NAMES, ICON_NAMES, PAGE_PATHS, SCENE_NAMES } from "../src/lib/registry.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// CONTENT_DIR lets the checks run against a test copy of the content folder.
const dir = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(root, "src/content");
const publicDir = path.join(root, "public");
const errors = [];
const warnings = []; // printed, but the build goes on

function load(name) {
  try {
    return JSON.parse(readFileSync(path.join(dir, name), "utf8"));
  } catch (e) {
    errors.push(`${name}: not valid JSON — ${e.message}`);
    return null;
  }
}

const str = (file, obj, key, where = "") => {
  if (!obj || typeof obj[key] !== "string" || !obj[key].trim()) {
    errors.push(`${file}${where}: "${key}" must be a non-empty text value`);
  }
};
const arr = (file, obj, key, where = "") => {
  if (!obj || !Array.isArray(obj[key]) || obj[key].length === 0) {
    errors.push(`${file}${where}: "${key}" must be a list with at least one item`);
    return [];
  }
  return obj[key];
};
// Only https://, site paths (/...) and mailto: are allowed, so a typo like
// "javascript:..." or an insecure "http://" link can never reach the page.
const url = (file, value, where) => {
  if (typeof value !== "string" || !/^(https:\/\/|\/(?!\/)|mailto:)/.test(value)) {
    errors.push(`${file}${where}: link "${value}" must start with https://, / or mailto:`);
  }
};
const optUrl = (file, value, where) => { if (value) url(file, value, where); };
// "Jan 2022 – Jan 2026", "Jul 2026 – Present" or a single "Jan 2022"
const MON = "(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)";
const PERIOD = new RegExp(`^${MON} \\d{4}( [–-] (${MON} \\d{4}|Present))?$`);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Half a day ahead, so a push from India just after midnight on the 1st passes on a build machine on UTC.
const today = new Date(Date.now() + 12 * 60 * 60 * 1000);
const thisMonth = today.getFullYear() * 12 + today.getMonth();
const monthNo = (s) => Number(s.slice(4)) * 12 + MONTHS.indexOf(s.slice(0, 3));
// Dates that can't be right: an end before its start, or a month that hasn't happened yet.
const period = (file, value, where, { strict = true } = {}) => {
  if (typeof value !== "string" || !value.trim()) return;
  if (!PERIOD.test(value)) {
    if (strict) errors.push(`${file}${where}: period "${value}" must look like "Jan 2022 – Jan 2026" or "Jul 2026 – Present"`);
    return;
  }
  const [from, to = from] = value.split(/ [–-] /);
  const start = monthNo(from);
  const end = to === "Present" ? Math.max(start, thisMonth) : monthNo(to);
  if (end < start) errors.push(`${file}${where}: period "${value}" ends before it starts`);
  if (start > thisMonth || end > thisMonth) errors.push(`${file}${where}: period "${value}" has a month that is still to come (use "Present" for something current)`);
};
const strList = (file, obj, key, where = "") =>
  arr(file, obj, key, where).forEach((v, i) => {
    if (typeof v !== "string" || !v.trim()) errors.push(`${file}${where}: "${key}[${i}]" must be a non-empty text value`);
  });
// Two entries with the same name are a copy-paste slip, and React needs names to be unique.
const unique = (file, items, key, where) => {
  const seen = new Set();
  (Array.isArray(items) ? items : []).forEach((x) => {
    const v = typeof x === "string" ? x : x?.[key];
    const id = typeof v === "string" ? v.trim().toLowerCase() : "";
    if (id && seen.has(id)) errors.push(`${file} ${where}: "${v}" is there twice`);
    seen.add(id);
  });
};

const isText = (x) => typeof x === "string";
const site = load("site.json");
if (site) {
  ["name", "firstName", "lastName", "role", "tagline", "statement", "email", "careerStart", "location"].forEach((k) => str("site.json", site, k));
  if (site.careerStart) {
    const d = new Date(`${site.careerStart}T00:00:00Z`);
    const real = /^\d{4}-\d{2}-\d{2}$/.test(site.careerStart) && !Number.isNaN(+d) && d.toISOString().startsWith(site.careerStart);
    if (!real) errors.push(`site.json: "careerStart" must be a real date like 2018-02-09 (found "${site.careerStart}")`);
    else if (d > today) errors.push(`site.json: "careerStart" ${site.careerStart} is in the future`);
  }
  if (site.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) errors.push(`site.json: "email" "${site.email}" is not an email address`);
  // A mistyped "auto:" value would be shown on the page as it is.
  if (/^auto:/.test(site.role) && site.role !== "auto:role") errors.push(`site.json: "role" "${site.role}" must be "auto:role" or a job title`);
  (site.stats || []).forEach((s, i) => {
    if (/^auto:/.test(s?.value) && !["auto:years", "auto:certifications"].includes(s.value)) errors.push(`site.json stats[${i}]: "${s.value}" must be "auto:years", "auto:certifications" or a typed number`);
  });
  unique("site.json", site.stats, "label", "stats");
  unique("site.json", site.socials, "label", "socials");
  unique("site.json", site.socials, "url", "socials");
  ["title", "text"].forEach((k) => str("site.json", site.contact, k, " contact"));
  if (site.contact?.note !== undefined) str("site.json", site.contact, "note", " contact");
  arr("site.json", site, "stats").forEach((s, i) => { str("site.json", s, "value", ` stats[${i}]`); str("site.json", s, "label", ` stats[${i}]`); if (s.url) url("site.json", s.url, ` stats[${i}]`); });
  if (site.cv) {
    if (!/^\/.+\.pdf$/i.test(site.cv)) errors.push(`site.json: "cv" must be a PDF path like "/cv/Devanshu-Tayal-CV.pdf" (or "" to hide the button)`);
  }
  // Photos and every other image path are checked for existence further down.
  // Each portrait also needs a 960px-wide copy named <photo>-960.webp: phones load it (src/lib/content.js portraitSrcSet).
  ["photo", "aboutPhoto", "contactPhoto"].forEach((k) => {
    const mid = isText(site[k]) && site[k].replace(/(\.\w+)$/, "-960$1");
    if (mid && site[k].startsWith("/images/") && !existsSync(path.join(publicDir, mid))) errors.push(`site.json: "${k}" needs a 960px-wide copy at public${mid} (phones load it)`);
  });
  arr("site.json", site, "socials").forEach((s, i) => { str("site.json", s, "label", ` socials[${i}]`); url("site.json", s.url, ` socials[${i}]`); });
}

// seo.json: facts for search engines and AI tools that no page shows (structured data, llms.txt, robots.txt).
const seoFile = load("seo.json");
if (seoFile) {
  str("seo.json", seoFile, "siteUrl");
  if (isText(seoFile.siteUrl) && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(seoFile.siteUrl)) errors.push(`seo.json: "siteUrl" must be the site's address, like https://www.example.com (found "${seoFile.siteUrl}")`);
  str("seo.json", seoFile, "shareImage");
  if (isText(seoFile.shareImage) && !existsSync(path.join(publicDir, seoFile.shareImage))) errors.push(`seo.json: "shareImage" ${seoFile.shareImage} was not found in public/`);
  if (seoFile.timeZone !== undefined) {
    try { new Intl.DateTimeFormat("en", { timeZone: seoFile.timeZone }); } catch { errors.push(`seo.json: "timeZone" "${seoFile.timeZone}" is not a time zone, like "Asia/Kolkata"`); }
  }
  if (seoFile.country !== undefined && !/^[A-Z]{2}$/.test(seoFile.country)) errors.push(`seo.json: "country" must be a two-letter code like "IN"`);
}
// Pictures are drawn in code, so a misspelt name would show nothing: the names are listed in src/lib/registry.js.
const SCENES = SCENE_NAMES;
const oneOf = (file, value, list, where) => { if (!list.includes(value)) errors.push(`${file}${where}: "${value}" is not one the site can draw. Use one of: ${list.join(", ")}`); };

const about = load("about.json");
if (about) {
  str("about.json", about, "title");
  strList("about.json", about, "bio");
  if (about.softSkills !== undefined) {
    arr("about.json", about.softSkills, "items", " softSkills").forEach((s, i) => {
      const w = ` softSkills.items[${i}]`;
      ["name", "use"].forEach((k) => str("about.json", s, k, w));
      str("about.json", s, "icon", w);
    });
    unique("about.json", about.softSkills?.items, "name", "softSkills");
  }
  if (about.journey !== undefined) {
    str("about.json", about.journey, "title", " journey");
    arr("about.json", about.journey, "items", " journey").forEach((j, i) => ["year", "title", "text", "icon"].forEach((k) => str("about.json", j, k, ` journey.items[${i}]`)));
    unique("about.json", about.journey?.items, "title", "journey");
  }
  const sk = about.skills;
  const skillItem = (it, w) => {
    if (!it || typeof it !== "object") { errors.push(`about.json${w}: must be an object like { "name": "Python" }`); return; }
    str("about.json", it, "name", w);
    str("about.json", it, "use", w);
  };
  if (!sk || typeof sk !== "object" || Array.isArray(sk)) errors.push(`about.json: "skills" must be an object with "groups"`);
  else {
    arr("about.json", sk, "groups", " skills").forEach((g, i) => {
      const w = ` skills.groups[${i}]`;
      str("about.json", g, "group", w); str("about.json", g, "descriptor", w);
      arr("about.json", g, "items", w).forEach((it, k) => skillItem(it, `${w}.items[${k}]`));
    });
    unique("about.json", sk.groups, "group", "skills.groups");
    unique("about.json", (sk.groups || []).flatMap((g) => g?.items || []), "name", "skills");
  }
}

const exp = load("experience.json");
if (exp) {
  arr("experience.json", exp, "roles").forEach((r, i) => {
    ["role", "company", "period"].forEach((k) => str("experience.json", r, k, ` roles[${i}]`));
    period("experience.json", r.period, ` roles[${i}]`);
    strList("experience.json", r, "highlights", ` roles[${i}]`);
    if (r.summary !== undefined) str("experience.json", r, "summary", ` roles[${i}]`);
    (r.impact || []).forEach((m, j) => {
      const w = ` roles[${i}].impact[${j}]`;
      str("experience.json", m, "value", w);
      str("experience.json", m, "label", w);
    });
  });
  // Newest first: the pages and the CV print the jobs in this order.
  const starts = (exp.roles || []).map((r) => String(r?.period).split(/ [–-] /)[0]).map((p) => (PERIOD.test(p) ? monthNo(p) : null));
  starts.forEach((s, i) => { if (i && s !== null && starts[i - 1] !== null && s > starts[i - 1]) errors.push(`experience.json roles[${i}] (${exp.roles[i].company}): jobs must be listed newest first`); });
  const seen = new Set();
  (exp.roles || []).forEach((r, i) => { const key = `${r?.role}|${r?.company}|${r?.period}`; if (seen.has(key)) errors.push(`experience.json roles[${i}]: this job is listed twice`); seen.add(key); });
  const current = (exp.roles || []).filter((r) => /present\s*$/i.test(r.period || ""));
  if (current.length > 1) errors.push(`experience.json: only one role can run to "Present" (found ${current.map((r) => r.company).join(", ")}). Give the older one an end date.`);
}

const projects = load("projects.json");
if (projects) {
  const cats = arr("projects.json", projects, "categories");
  arr("projects.json", projects, "items").forEach((p, i) => {
    const w = ` items[${i}] (${p.title || "untitled"})`;
    ["title", "summary", "category"].forEach((k) => str("projects.json", p, k, w));
    // Client projects have no public link; everything else needs one.
    if (p.client) { if (p.url) url("projects.json", p.url, w); } else url("projects.json", p.url, w);
    if (p.cv !== undefined && typeof p.cv !== "boolean") errors.push(`projects.json${w}: "cv" must be true or false (true puts the project in the CV)`);
    if (p.points !== undefined) errors.push(`projects.json${w}: "points" is no longer used. The CV shows the project's "summary", "tags" and link; use "cv": true to include it`);
    period("projects.json", p.period, w);
    if (p.shows !== undefined) str("projects.json", p, "shows", w);
    if (p.category && !cats.includes(p.category)) errors.push(`projects.json${w}: category "${p.category}" is not in "categories" (${cats.join(", ")})`);
    if (p.image) url("projects.json", p.image, w);
    if (p.cover !== undefined && p.cover !== "") oneOf("projects.json", p.cover, COVER_NAMES, `${w}.cover`);
  });
  unique("projects.json", projects.categories, "", "categories");
  unique("projects.json", projects.items, "title", "items");
  (projects.caseStudies || []).forEach((c, i) => {
    const w = ` caseStudies[${i}] (${c?.title || "untitled"})`;
    ["title", "company", "year", "problem"].forEach((k) => str("projects.json", c, k, w));
    if (c?.scene !== undefined) {
      oneOf("projects.json", c.scene, SCENES, `${w}.scene`);
      ["before", "after"].forEach((k) => str("projects.json", c, k, w));
    }
    if (c?.art !== undefined) {
      if (ART_NAMES.length) oneOf("projects.json", c.art, ART_NAMES, `${w}.art`);
      else errors.push(`projects.json${w}: "art" is no longer used (the Home cards show the "scene"). Remove it`);
    }
    if (c?.architecture !== undefined) {
      str("projects.json", c, "did", w);
      if (!Array.isArray(c.architecture) || c.architecture.length < 2 || !c.architecture.every((col) => Array.isArray(col) && col.length > 0 && col.length < 4 && col.every(isText))) errors.push(`projects.json${w}: "architecture" must be a list of 2 or more columns, each with 1 to 3 box names`);
    }
    if (c?.accent !== undefined && !String(c?.title).includes(c.accent)) errors.push(`projects.json${w}: "accent" must be copied word for word from "title"`);
    if (exp && isText(c?.company) && !(exp.roles || []).some((r) => String(r?.company).startsWith(c.company))) errors.push(`projects.json${w}: company "${c.company}" is not in experience.json`);
    if (c?.result !== undefined) ["value", "label"].forEach((k) => str("projects.json", c.result, k, `${w}.result`));
  });
  unique("projects.json", projects.caseStudies, "title", "caseStudies");
}

const beyond = load("beyond.json");
if (beyond) {
  arr("beyond.json", beyond, "communities").forEach((c, i) => {
    ["name", "role", "text"].forEach((k) => str("beyond.json", c, k, ` communities[${i}]`));
    ["url", "logo", "cover"].forEach((k) => optUrl("beyond.json", c[k], ` communities[${i}].${k}`));
  });
  arr("beyond.json", beyond, "achievements").forEach((a, i) => {
    ["title", "issuer", "period", "text"].forEach((k) => str("beyond.json", a, k, ` achievements[${i}]`));
    period("beyond.json", a.period, ` achievements[${i}]`, { strict: false });
    (a.years || []).forEach((y) => {
      if (!/^(19|20)\d{2}$/.test(y)) errors.push(`beyond.json achievements[${i}]: year "${y}" must be four digits, like "2026"`);
      else if (a.period && !a.period.includes(y)) errors.push(`beyond.json achievements[${i}]: "years" has ${y} but "period" is "${a.period}"`);
    });
    if (a.period && !/\d{4}/.test(a.period)) errors.push(`beyond.json achievements[${i}]: period "${a.period}" must include a year, like "Jan 2026 – Present"`);
  });
  (beyond.testimonials || []).forEach((t, i) => {
    ["name", "role", "quote"].forEach((k) => str("beyond.json", t, k, ` testimonials[${i}]`));
    if (t?.highlight && !String(t.quote).includes(t.highlight)) errors.push(`beyond.json testimonials[${i}] (${t.name}): "highlight" must be copied word for word from "quote"`);
  });
  unique("beyond.json", beyond.achievements, "title", "achievements");
  unique("beyond.json", beyond.communities, "name", "communities");
  unique("beyond.json", beyond.testimonials, "name", "testimonials");
}

const cred = load("credentials.json");
if (cred) {
  arr("credentials.json", cred, "education").forEach((e, i) => {
    ["period", "institution", "degree"].forEach((k) => str("credentials.json", e, k, ` education[${i}]`));
    if (e?.period && !/\d{4}/.test(e.period)) errors.push(`credentials.json education[${i}]: period "${e.period}" must include a year`);
  });
  unique("credentials.json", cred.certifications, "name", "certifications");
  arr("credentials.json", cred, "certifications").forEach((c, i) => {
    ["name", "issuer"].forEach((k) => str("credentials.json", c, k, ` certifications[${i}]`));
    const topics = Array.isArray(c.areas) ? c.areas : [];
    if (!topics.length || topics.some((a) => typeof a !== "string" || !a.trim()) || new Set(topics).size < topics.length)
      errors.push(`credentials.json certifications[${i}]: "areas" must list one or more different topics, or it is missing from "What they cover"`);
    optUrl("credentials.json", c.logo, ` certifications[${i}].logo`);
    optUrl("credentials.json", c.url, ` certifications[${i}].url`);
  });
}

const nav = load("navigation.json");
if (nav) {
  arr("navigation.json", nav, "primary");
  [...(nav.primary || []).map((l, i) => [l, ` primary[${i}]`]), [nav.cta, " cta"]].forEach(([l, w]) => ["label", "path"].forEach((k) => str("navigation.json", l, k, w)));
  unique("navigation.json", nav.primary, "path", "primary");
}

// ---------- Pages ----------
// Every page the app has (the PAGES list in src/App.jsx) needs a title and description in site.json seo.pages, or it
// gets no HTML file, sitemap entry or link preview. Links inside the site must go to one of those pages.
const ROUTES = PAGE_PATHS;
if (site) {
  const seo = site.seo?.pages || {};
  str("site.json", site.seo, "description", " seo");
  ROUTES.filter((p) => !seo[p]).forEach((p) => errors.push(`site.json seo.pages: the page ${p} is missing. Add it with a "title" and "description"`));
  Object.entries(seo).forEach(([p, m]) => {
    ["title", "description"].forEach((k) => str("site.json", m, k, ` seo.pages["${p}"]`));
    // Search results cut longer texts (the build cuts a description at a word and adds "…").
    if (isText(m?.title) && m.title.length > 60) warnings.push(`site.json seo.pages["${p}"]: title is ${m.title.length} characters; search results show about 60`);
    if (isText(m?.description) && m.description.length > META_DESCRIPTION_MAX) warnings.push(`site.json seo.pages["${p}"]: description is ${m.description.length} characters, so it is cut to ${META_DESCRIPTION_MAX} at a word`);
    if (ROUTES.length && !ROUTES.includes(p)) errors.push(`site.json seo.pages: "${p}" is not a page of the site (${ROUTES.join(", ")})`);
  });
  unique("site.json", Object.values(seo), "title", "seo.pages titles");
  unique("site.json", Object.values(seo), "description", "seo.pages descriptions");
}
const pageLink = (file, value, where) => {
  if (typeof value !== "string" || !value.startsWith("/") || !ROUTES.length) return;
  const page = value.split(/[?#]/)[0];
  if (!ROUTES.includes(page) && !existsSync(path.join(publicDir, page))) errors.push(`${file} ${where}: "${value}" is not a page of the site (${ROUTES.join(", ")})`);
};
(site?.stats || []).forEach((s, i) => pageLink("site.json", s?.url, `stats[${i}]`));
[...(nav?.primary || []), nav?.cta].forEach((l) => pageLink("navigation.json", l?.path, l?.label));

// ---------- Numbers and the CV ----------
// The CV may only say what the site shows. Its one CV-only wording is impact[].cv, so each of those must give the
// same number as the result it stands for, and no other number or name (Copilot, Azure, …) than the pages show for
// that job. "note" doesn't count: no page shows it.
const FIGURE = /\$?\d[\d,.]*\s?[%K]?\+?/g;
const figures = (s) => (String(s ?? "").match(FIGURE) || []).map((n) => n.replace(/[\s,]|[.,]$/g, ""));
const bare = (n) => n.replace(/\+$/, "");
const companyCases = (company) => (projects?.caseStudies || []).filter((c) => isText(c?.company) && isText(company) && company.startsWith(c.company));
const sameFigure = (list, n) => list.some((x) => bare(x) === bare(n));
(exp?.roles || []).forEach((r, i) => {
  const bullets = (r.highlights || []).filter(isText).join("\n");
  const impact = (r.impact || []).filter(Boolean);
  const shown = [
    r.role, r.company, r.summary, bullets, ...impact.flatMap((m) => [m.value, m.label]),
    ...companyCases(r.company).flatMap((c) => [c.title, c.problem, c.result?.value, c.result?.label]),
  ].filter(isText).join("\n");
  impact.forEach((m, j) => {
    const w = `experience.json roles[${i}].impact[${j}] (${m.label})`;
    const [value] = figures(m.value);
    if (!value) return;
    const inBullets = sameFigure(figures(bullets), value);
    if (m.cv === undefined) {
      if (!inBullets) errors.push(`${w}: ${m.value} is not in the CV. Add a "cv" sentence with it, or mention it in "highlights"`);
      return;
    }
    if (!isText(m.cv) || !m.cv.trim()) { errors.push(`${w}: "cv" must be a sentence`); return; }
    const said = figures(m.cv);
    if (!said.includes(value)) errors.push(`${w}: the "cv" sentence must give the same number as "value" (${m.value}): "${m.cv}"`);
    if (inBullets) errors.push(`${w}: ${m.value} is also in "highlights", so the CV would say it twice. Remove one of them`);
    said.filter((n) => n !== value && !figures(shown).includes(n)).forEach((n) => errors.push(`${w}: the "cv" sentence says ${n}, which the site doesn't show for this job`));
    // Names: words with a capital letter, apart from the first word of the sentence.
    (m.cv.replace(/\{\w+\}/g, "").split(/\s+/).slice(1).join(" ").match(/\b[A-Z][\w.+#]*\w|\b[A-Z]\b/g) || [])
      .filter((n) => !new RegExp(`(^|\\W)${n.replace(/[.+#]/g, "\\$&")}(?!\\w)`, "i").test(shown))
      .forEach((n) => errors.push(`${w}: the "cv" sentence mentions ${n}, which the site doesn't show for this job`));
  });
});
// A case study repeats a result from that job, so the two must agree.
(projects?.caseStudies || []).forEach((c, i) => {
  const [value] = figures(c?.result?.value);
  const jobs = (exp?.roles || []).filter((r) => companyCases(r.company).includes(c));
  if (value && jobs.length && !jobs.some((r) => figures([...(r.highlights || []), ...(r.impact || []).map((m) => m?.value)].join("\n")).includes(value))) {
    errors.push(`projects.json caseStudies[${i}] (${c.title}): the result ${c.result.value} is not in experience.json for ${c.company}`);
  }
});
// Years of experience are counted from careerStart, so it can't be later than the first job listed.
if (exp?.roles?.length && /^\d{4}-\d{2}/.test(site?.careerStart || "")) {
  const first = exp.roles.map((r) => String(r.period).split(/ [–-] /)[0]).filter((p) => PERIOD.test(p)).map(monthNo).sort((a, b) => a - b)[0];
  const [y, m] = site.careerStart.split("-").map(Number);
  if (first !== undefined && y * 12 + m - 1 > first) errors.push(`site.json: "careerStart" ${site.careerStart} is later than the first job in experience.json`);
}

// ---------- Checks across every content file ----------
// Placeholders the site knows how to fill (PLACEHOLDERS in src/lib/derive.js).
const PLACEHOLDERS = new Set(PLACEHOLDER_NAMES);
// Icon names the site can draw (src/lib/registry.js, kept in step with src/components/ui/Icon.jsx).
const ICONS = new Set(ICON_NAMES);

// The fields the site passes through fill(). Anywhere else a placeholder would show up as "{years}".
// If a page starts filling another field, add it here.
const FILLED = [
  /^about\.json (bio\[\d+\]|softSkills\.(intro|items\[\d+\]\.(use|proof))|journey\.(intro|items\[\d+\]\.text))$/,
  /^experience\.json (intro|roles\[\d+\]\.impact\[\d+\]\.cv)$/,
  /^beyond\.json intro$/,
  /^site\.json seo\.(description|pages\..+\.(title|description))$/,
];

const IMAGE_KEY = /^(logo|cover|image|photo\w*|aboutPhoto\w*|contactPhoto\w*)$/;
function walk(file, value, where) {
  if (Array.isArray(value)) return value.forEach((v, i) => walk(file, v, `${where}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).forEach(([k, v]) => {
      const w = where ? `${where}.${k}` : k;
      // A bare name (like a project cover style "fraud") is fine; anything that looks like a path or link must be a local image.
      if (typeof v === "string" && v && IMAGE_KEY.test(k) && /[:/]/.test(v) && !/^\/images\/[\w./-]+$/.test(v)) {
        errors.push(`${file} ${w}: image "${v}" must be a file in public/images, written like "/images/name.webp".`);
      } else if (typeof v === "string" && v && (IMAGE_KEY.test(k) || v.startsWith("/images/")) && v.startsWith("/") && !existsSync(path.join(publicDir, v))) {
        errors.push(`${file} ${w}: image "${v}" was not found in public${v}. Check the file name or upload it.`);
      }
      if (k === "icon" && typeof v === "string" && v && !ICONS.has(v)) {
        errors.push(`${file} ${w}: icon "${v}" is not one the site has. Use one of: ${[...ICONS].join(", ")}`);
      }
      walk(file, v, w);
    });
  }
  if (typeof value === "string") {
    const rest = value.replace(/\{\w+\}/g, "");
    if (/[{}]/.test(rest)) errors.push(`${file} ${where}: a placeholder is not closed or mistyped in "${value.slice(0, 80)}". Write it like {years}`);
    if (rest !== value && !FILLED.some((f) => f.test(`${file} ${where}`))) errors.push(`${file} ${where}: placeholders are not filled in here, so visitors would see "${value.match(/\{\w+\}/)[0]}". Type the value instead`);
    for (const m of value.matchAll(/\{(\w+)\}/g)) {
      if (!PLACEHOLDERS.has(m[1])) errors.push(`${file} ${where}: unknown placeholder "{${m[1]}}". Use one of: ${[...PLACEHOLDERS].map((p) => `{${p}}`).join(", ")}`);
    }
  }
}
for (const [file, data] of [["seo.json", seoFile], ["site.json", site], ["about.json", about], ["experience.json", exp], ["projects.json", projects], ["beyond.json", beyond], ["credentials.json", cred], ["navigation.json", nav]]) {
  if (data) walk(file, data, "");
}

if (warnings.length) console.warn(`\n• Worth a look (${warnings.length}):\n  - ${warnings.join("\n  - ")}\n`);
if (errors.length) {
  console.error(`\n✖ Content check failed (${errors.length}):\n  - ${errors.join("\n  - ")}\n`);
  process.exit(1);
}
console.log("✓ Content check passed");
