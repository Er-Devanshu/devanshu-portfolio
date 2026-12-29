// Runs after `vite build`. Writes one static HTML file per page (dist/about/index.html, …)
// with the full page content, that page's own title, description, canonical URL, share tags
// and preloads, plus a real 404 page, a sitemap and llms.txt. Visitors, search engines, AI
// crawlers and link previews get the finished page at once; React then takes over the same
// HTML in the browser ("hydration", see src/main.jsx).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { dateFromISO, makeFill, metaDescription, officialCertName, resolveRole, splitHonorific } from "../src/lib/derive.js";
import { NOT_FOUND_FILE, PAGES } from "../src/lib/registry.js";
import { buildDate, esc, readContent as read, root, siteUrl } from "./lib/shared.mjs";

const dist = path.join(root, "dist");
const site = read("site.json");
const seo = read("seo.json");
const about = read("about.json");
const credentials = read("credentials.json");
const beyond = read("beyond.json");
const experience = read("experience.json");
// The same day `vite build` used (dist/.vite/build-date.txt), so the HTML matches the browser code exactly.
const BUILD_DATE = buildDate(seo, { fromDist: true });
process.env.BUILD_DATE = BUILD_DATE; // for the Node build of the app below (vite.config.js reads it)
const fill = makeFill({ site, experience, credentials, beyond }, dateFromISO(BUILD_DATE));

const ORIGIN = siteUrl(seo);
// "Er. Devanshu Tayal": "Er." is an honorific, so labels and structured data use the plain name.
const { prefix: HONORIFIC, name: PLAIN_NAME } = splitHonorific(site.name);
const template = readFileSync(path.join(dist, "index.html"), "utf8");
// Sentences of the Contact note: "Open to …" is the availability, the rest is location and ways of working.
const noteSentences = String(site.contact?.note || "").split(/(?<=[.!?])\s+/).filter(Boolean);
const availability = noteSentences.find((x) => /^open to\b/i.test(x)) || "";
const workNote = noteSentences.filter((x) => x !== availability).join(" ");
// LinkedIn's own form of a profile address (with www.), as search engines match profiles.
const profileUrl = (url) => url.replace(/^https:\/\/(?:[a-z]{2}\.)?linkedin\.com\//i, "https://www.linkedin.com/");

// Which built files each page needs, written by `vite build --manifest`. Removed again below: it is not for the web.
const manifestFile = path.join(dist, ".vite/manifest.json");
if (!existsSync(manifestFile)) {
  console.error("✗ dist/.vite/manifest.json is missing. Run the whole build with `npm run build`.");
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));

// The React app compiled for Node, so it can be rendered to HTML here. Kept out of dist and deleted afterwards.
const ssrDir = path.join(root, "node_modules/.cache/portfolio-ssr");
await build({ root, logLevel: "warn", build: { ssr: "src/entry-server.jsx", outDir: ssrDir, emptyOutDir: true, copyPublicDir: false } });
const { renderPage } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

// Page component of each route with its own file (src/lib/registry.js). Home is part of the main bundle.
const PAGE_FILE = { ...Object.fromEntries(PAGES.map((p) => [p.path, p.file])), "/404": NOT_FOUND_FILE };

// Fonts of the first screen, fetched early so headings don't change typeface after they appear.
const font = (name) => `node_modules/@fontsource/${name.replace(/-latin.*/, "")}/files/${name}.woff2`;
const FONTS = ["instrument-serif-latin-400-normal", "inter-latin-400-normal"];
const ITALIC_FONT = "instrument-serif-latin-400-italic"; // the orange word in the Home and Contact headings

function pageAssets(route) {
  const css = new Set();
  const js = new Set();
  const add = (key) => {
    const chunk = manifest[key];
    if (!chunk) throw new Error(`"${key}" is not in the build manifest (needed by ${route}).`);
    if (js.has(chunk.file)) return;
    js.add(chunk.file);
    chunk.css?.forEach((file) => css.add(file));
    chunk.imports?.forEach(add);
  };
  if (route !== "/") {
    if (!PAGE_FILE[route]) throw new Error(`${route} is not in PAGES in src/lib/registry.js.`);
    add(`src/pages/${PAGE_FILE[route]}.jsx`);
  }
  const fonts = [...FONTS, ...(route === "/" || route === "/contact" ? [ITALIC_FONT] : [])].map((name) => {
    const file = manifest[font(name)]?.file;
    if (!file) throw new Error(`Font ${name} is not in the build manifest.`);
    return file;
  });
  const missing = (file) => !template.includes(`"/${file}"`); // the template already links the shared files
  return {
    fonts: fonts.map((file) => `<link rel="preload" as="font" type="font/woff2" href="/${file}" crossorigin />`),
    css: [...css].filter(missing).map((file) => `<link rel="stylesheet" crossorigin href="/${file}" />`),
    js: [...js].filter(missing).map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`),
  };
}

// Before (or without) JavaScript, scroll-reveal content is simply visible; App.jsx removes the class.
const PRERENDERED_CSS = "<style>.prerendered .reveal{opacity:1;transform:none}</style>";
// Without JavaScript: show the phone menu as a plain list of links and the skills chart in its final state.
const NOSCRIPT_CSS = `<noscript><style>.mobile-toggle,.copy-email,.voices-toggle{display:none}@media (max-width:860px){.site-header{position:static;height:auto}.header-inner{flex-direction:column;align-items:stretch;padding-block:18px}.brand{align-self:flex-start}.main-nav{position:static;visibility:visible;opacity:1;padding:0}.nav-list{flex-flow:row wrap;gap:0 22px}.nav-list>li{border:0}.nav-link{width:auto;min-height:44px;font-family:inherit;font-size:1rem}}</style></noscript>`;

// Everything here comes from the content: site.json (name, photo, location, Contact "What I can help with" items,
// socials), seo.json (region, country, area served), experience, credentials, beyond and about.
const services = (site.contact?.help?.items || []).map((i) => i.title).filter(Boolean);
const person = {
  "@type": "Person",
  "@id": `${ORIGIN}/#person`,
  name: PLAIN_NAME,
  ...(HONORIFIC ? { honorificPrefix: HONORIFIC, alternateName: site.name } : {}),
  jobTitle: resolveRole(site, experience),
  url: `${ORIGIN}/`,
  // For agents and search engines. It is in the structured data only, never in the visible HTML.
  ...(site.email ? { email: `mailto:${site.email}` } : {}),
  ...(site.photo ? { image: ORIGIN + site.photo } : {}),
  worksFor: { "@type": "Organization", name: fill("{company}") },
  address: {
    "@type": "PostalAddress",
    addressLocality: (site.location || "").split(",")[0].trim() || undefined,
    addressRegion: seo.region || undefined,
    addressCountry: seo.country || undefined,
  },
  ...(services.length ? {
    makesOffer: services.map((name) => ({
      "@type": "Offer", ...(seo.areaServed ? { areaServed: seo.areaServed } : {}), itemOffered: { "@type": "Service", name },
    })),
  } : {}),
  alumniOf: credentials.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
  hasCredential: credentials.certifications.map((c) => ({
    "@type": "EducationalOccupationalCredential",
    name: c.name,
    credentialCategory: "certification",
    recognizedBy: { "@type": "Organization", name: c.issuer },
  })),
  // Only honours (entries with "years") are awards; teaching and reviewing are roles.
  award: (beyond.achievements || []).filter((a) => a.years?.length).map((a) => `${a.title}, ${a.issuer} (${a.years.join(", ")})`),
  memberOf: (beyond.communities || []).map((c) => ({ "@type": "Organization", name: c.name, ...(c.url ? { url: c.url } : {}) })),
  knowsAbout: about.skills.groups.flatMap((g) => g.items.map((i) => i.name)),
  sameAs: site.socials.map((s) => profileUrl(s.url)),
};
const website = { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: PLAIN_NAME, inLanguage: "en" };

const PAGE_TYPE = { "/": "ProfilePage", "/about": "ProfilePage", "/contact": "ContactPage" };
function structuredData(route, title, description) {
  const page = {
    "@type": PAGE_TYPE[route] || "WebPage",
    "@id": `${ORIGIN}${route}#page`,
    url: ORIGIN + route,
    name: title,
    description,
    isPartOf: { "@id": website["@id"] },
    about: { "@id": person["@id"] },
    ...(route === "/" || route === "/about" ? { mainEntity: { "@id": person["@id"] } } : {}),
  };
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": [person, website, page] });
  return `<script type="application/ld+json">${json.replace(/</g, "\\u003c")}</script>`;
}

// Search Console / Bing Webmaster verification, only when set in site.json seo.
const verification = [
  site.seo.googleVerification && `<meta name="google-site-verification" content="${esc(site.seo.googleVerification)}" />`,
  site.seo.bingVerification && `<meta name="msvalidate.01" content="${esc(site.seo.bingVerification)}" />`,
].filter(Boolean).join("\n    ");

// The About page is a profile in link previews; Home stays "website".
const PROFILE_TAGS = [
  '<meta property="og:type" content="profile" />',
  `<meta property="profile:first_name" content="${esc(PLAIN_NAME.split(" ").slice(0, -1).join(" ") || PLAIN_NAME)}" />`,
  `<meta property="profile:last_name" content="${esc(site.lastName || PLAIN_NAME.split(" ").at(-1))}" />`,
].join("\n    ");

async function render(route, { title, description: fullDescription, robots = "index, follow" }) {
  const url = ORIGIN + route;
  const description = metaDescription(fullDescription);
  const page = await renderPage(route);
  // React puts image preloads in front of the page; the important one (the portrait) belongs in <head>.
  const [imagePreloads] = page.html.match(/^(?:<link rel="preload"[^>]*>)*/);
  const body = page.html.slice(imagePreloads.length);
  if (/<script/i.test(body)) throw new Error(`${route}: the page HTML contains an inline script, which the site's CSP blocks.`);
  if (site.email && page.html.includes(site.email)) throw new Error(`${route}: the page HTML contains the email address.`);
  const assets = pageAssets(route);
  const preload = [...assets.fonts, ...(imagePreloads.match(/<link[^>]*>/g) || []).filter((l) => /fetchpriority="high"/i.test(l))];
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta name="robots" content=")[^"]*/, `$1${robots}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${esc(`${PLAIN_NAME}, ${resolveRole(site, experience)}`)}`)
    .replace(/<meta property="og:type" content="website" \/>/, (tag) => (route === "/about" ? PROFILE_TAGS : tag))
    .replace("<!--verification-->", verification)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<html lang="en">', '<html lang="en" class="prerendered">')
    .replace("<!--page-preload-->", preload.join("\n    "))
    .replace("</head>", () => `  ${[...assets.css, ...assets.js, PRERENDERED_CSS, NOSCRIPT_CSS].join("\n    ")}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root" data-stamp="${esc(page.stamp)}">${body}</div>`)
    .replace("<!--structured-data-->", robots.startsWith("noindex") ? "" : structuredData(route, title, description));
  if (robots.startsWith("noindex")) html = html.replace(/\s*<link rel="canonical"[^>]*>/, "").replace(/\s*<meta property="og:url"[^>]*>/, "");
  if (!html.includes(`<div id="root" data-stamp=`) || !html.includes('class="prerendered"')) throw new Error(`${route}: index.html no longer matches what prerender.mjs fills in.`);
  return html;
}

const pages = Object.fromEntries(
  Object.entries(site.seo.pages).map(([r, m]) => [r, { ...m, title: fill(m.title), description: fill(m.description) }])
);
for (const [route, meta] of Object.entries(pages)) {
  const file = route === "/" ? path.join(dist, "index.html") : path.join(dist, route.slice(1), "index.html");
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, await render(route, meta));
}

// Real 404 page (served by the web server, LiteSpeed on Hostinger, with a 404 status; the React app renders "Page not found").
writeFileSync(
  path.join(dist, "404.html"),
  await render("/404", { title: `Page not found — ${PLAIN_NAME}`, description: fill(site.seo.description), robots: "noindex, follow" })
);

// Sitemap. <lastmod> is the date of the last commit that changed a page's own files, so it moves only when the page
// does. A shallow clone has no history to tell that from, so the dates are left out there.
const git = (...args) => {
  try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
};
const hasHistory = git("rev-parse", "--is-shallow-repository") === "false";
const CONTENT_OF = {
  "/": ["site", "projects", "beyond"], "/about": ["about", "site"], "/experience": ["experience"],
  "/projects": ["projects"], "/beyond": ["beyond"], "/credentials": ["credentials"], "/contact": ["site"], "/privacy": [],
};
const lastmod = (route) => {
  if (!hasHistory) return "";
  const files = [`src/pages/${PAGE_FILE[route]}.jsx`, ...(CONTENT_OF[route] || []).map((n) => `src/content/${n}.json`)];
  const date = git("log", "-1", "--format=%cs", "--", ...files);
  return date ? `<lastmod>${date}</lastmod>` : "";
};
writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages)
    .map((r) => `  <url><loc>${ORIGIN}${r}</loc>${lastmod(r)}</url>`)
    .join("\n")}${site.cv && existsSync(path.join(dist, site.cv)) ? `\n  <url><loc>${ORIGIN}${site.cv}</loc></url>` : ""}\n</urlset>\n`
);

// A Markdown copy of each page (index.md), served when a request asks for text/markdown (public/.htaccess).
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'", "#39": "'", nbsp: " " };
function markdown(html) {
  return html.slice(html.indexOf("<main"), html.lastIndexOf("</main>"))
    // Headings drawn letter by letter carry their words in aria-label.
    .replace(/<h([1-6])\b([^>]*?) aria-label="([^"]*)"([^>]*)>[\s\S]*?<\/h\1>/g, "<h$1$2$4>$3</h$1>")
    .replace(/<(svg|button|style|noscript)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => {
      const label = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      return label ? ` [${label}](${href.startsWith("/") ? ORIGIN + href : href}) ` : "";
    })
    .replace(/<h([1-6])\b[^>]*>/g, (_, n) => `\n\n${"#".repeat(Number(n))} `)
    .replace(/<li\b[^>]*>/g, "\n- ")
    .replace(/<\/(h[1-6]|p|ul|ol|dl|section|article|div|figure|details|summary)>|<br\s*\/?>/g, "\n")
    .replace(/<\/(span|strong|em|dt|dd|b)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|#x27|#39|nbsp);/g, (_, e) => ENTITIES[e])
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim() + "\n";
}
for (const route of Object.keys(pages)) {
  const dir = path.join(dist, route.slice(1));
  writeFileSync(path.join(dir, "index.md"), markdown(readFileSync(path.join(dir, "index.html"), "utf8")));
}

// llms.txt: a short, plain summary for AI assistants and search tools.
// Every fact comes from the content (availability and ways of working from site.json → contact.note).
const llms = [
  `# ${PLAIN_NAME}`,
  "",
  `> ${fill(site.seo.description)}`,
  "",
  "## Facts",
  `- Current role: ${resolveRole(site, experience)} at ${fill("{company}")}`,
  `- Location: ${workNote.includes(site.location.split(",")[0]) ? workNote : `${site.location}. ${workNote}`.trim()}`,
  ...(availability ? [`- Availability: ${availability}`] : []),
  ...(services.length ? [`- Services: ${services.join("; ")}`] : []),
  `- Experience: ${fill("{years}")}+ years (since ${site.careerStart.slice(0, 4)}) in data, BI, machine learning and generative AI`,
  `- Certifications: ${credentials.certifications.map(officialCertName).join("; ")}`,
  ...(site.cv ? [`- CV: ${ORIGIN}${site.cv}`] : []),
  `- Contact: ${ORIGIN}/contact (LinkedIn or email)`,
  "",
  "## Pages",
  ...Object.entries(pages).map(([r, m]) => `- [${m.title}](${ORIGIN}${r}): ${m.description}`),
  "",
  "## Profiles",
  ...site.socials.map((s) => `- [${s.label}](${s.url})`),
  "",
];
writeFileSync(path.join(dist, "llms.txt"), llms.join("\n"));

// robots.txt, written here so the site address is typed only once (seo.json).
writeFileSync(path.join(dist, "robots.txt"), `User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=no\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

rmSync(path.dirname(manifestFile), { recursive: true, force: true });
rmSync(ssrDir, { recursive: true, force: true });

console.log(`✓ Prerendered ${Object.keys(pages).length} pages + 404 (with Markdown copies), sitemap, robots.txt and llms.txt (facts as of ${BUILD_DATE})`);
