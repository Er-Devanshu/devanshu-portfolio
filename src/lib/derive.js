// Facts worked out from the content files, so each fact is typed in one place only.
// Used by the site (src/lib/content.js) and by the build (scripts/prerender.mjs, scripts/build-cv.mjs).
//
// Placeholders you can use in content text:
//   {years}          full years since site.careerStart            e.g. 8
//   {role}           job title of your current role               from experience.json
//   {company}        company of your current role (short name)    from experience.json
//   {certifications} your certifications as one readable list     from credentials.json
//   {certCount}      how many certifications                      from credentials.json
//   {companies}      how many companies you've worked at          from experience.json
//   {communities}    how many communities you lead                from beyond.json
// The content check (scripts/validate-content.mjs) imports PLACEHOLDERS below, so keep it in step with makeFill.
export const PLACEHOLDERS = ["years", "role", "company", "certifications", "certCount", "companies", "communities"];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const isNow = (s) => /^(present|now|current)$/i.test(String(s).trim());

// "Jan 2022" -> a month number (year × 12 + month, Jan = 0); null if it isn't a month and year.
export function monthIndex(part) {
  const [mon, year] = String(part ?? "").trim().split(/\s+/);
  const m = MONTHS.indexOf((mon || "").slice(0, 3).toLowerCase());
  return m >= 0 && /^\d{4}$/.test(year || "") ? Number(year) * 12 + m : null;
}
// The month number of a date.
export const monthOfDate = (date) => date.getFullYear() * 12 + date.getMonth();

// For sorting: "Present" is always the latest.
const bounds = (period) => {
  const [a, b = a] = String(period).split(/\s*[–-]\s*/);
  const at = (part) => (isNow(part) ? Infinity : monthIndex(part) ?? 0);
  return { start: at(a), end: at(b) };
};

// "2026-12-15" -> that day at midnight, local time (so yearsSince counts calendar days, not UTC hours).
export function dateFromISO(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function yearsSince(dateString, now = new Date()) {
  const [y, m, d] = dateString.split("-").map(Number);
  let years = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) years -= 1;
  return years;
}

// "Analytix Business Solutions Pvt. Ltd" -> "Analytix Business Solutions"
const shortCompany = (name) =>
  String(name).replace(/[\s,]+(Pvt\.?\s*Ltd\.?|Private Limited|Ltd\.?|Inc\.?|LLC|LLP)$/i, "").trim();

// The current role: one that runs to "Present", otherwise the one that ended last.
export function currentRole(experience) {
  const roles = experience?.roles || [];
  return [...roles].sort((x, y) => {
    const a = bounds(x.period), b = bounds(y.period);
    return b.end - a.end || b.start - a.start;
  })[0];
}

// "A, B and C"
export const readableList = (items) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

// Certifications marked "headline": true are listed; if none are marked, all are.
function certificationList(credentials) {
  const all = credentials?.certifications || [];
  const chosen = all.some((c) => c.headline) ? all.filter((c) => c.headline) : all;
  return readableList(chosen.map((c) => c.short || c.name));
}

export function makeFill({ site, experience, credentials, beyond }, now = new Date()) {
  const cur = currentRole(experience) || {};
  const values = {
    years: () => String(yearsSince(site.careerStart, now)),
    role: () => cur.role || "",
    company: () => shortCompany(cur.company || ""),
    certifications: () => certificationList(credentials),
    certCount: () => String(credentials?.certifications?.length || 0),
    companies: () => String(new Set((experience?.roles || []).map((r) => shortCompany(r.company))).size),
    communities: () => String(beyond?.communities?.length || 0),
  };
  return (text) => String(text ?? "").replace(/\{(\w+)\}/g, (all, key) => (values[key] ? values[key]() : all));
}

// Search results show about 155 characters of a description. A longer one is cut at a word and ends in "…",
// the same way in the built pages (scripts/prerender.mjs) and in the browser (src/hooks/usePageTitle.js).
export const META_DESCRIPTION_MAX = 155;
export function metaDescription(text, max = META_DESCRIPTION_MAX) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "")}…`;
}

// "Er. Devanshu Tayal" -> { prefix: "Er.", name: "Devanshu Tayal" }, for structured data and share tags.
export function splitHonorific(fullName) {
  const [, prefix = "", name = fullName] = String(fullName).match(/^((?:Er|Dr|Mr|Ms|Mrs|Prof)\.)\s+(.+)$/) || [];
  return { prefix, name };
}

// site.role can be typed, or "auto:role" to always show the current job title.
export const resolveRole = (site, experience) =>
  site.role === "auto:role" ? currentRole(experience)?.role || "" : site.role;

// Official certification names, as recruiters and ATS tools expect them:
// "Microsoft Certified: …", "Salesforce Certified …", others as written.
export const officialCertName = (c) =>
  c.issuer === "Microsoft" ? `Microsoft Certified: ${c.name}`
    : c.issuer === "Salesforce" && !/^Salesforce/i.test(c.name) ? `Salesforce Certified ${c.name}`
      : c.name;

// "Aegis Soft Tech" -> "aegis-soft-tech": for ids and addresses.
export const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Address of a case study on the Projects page: /projects#secured-finance-dashboards
export const caseId = slug;
