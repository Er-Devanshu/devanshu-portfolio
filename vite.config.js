import { Buffer } from "node:buffer";
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { buildDate, esc, siteUrl } from "./scripts/lib/shared.mjs";
import { dateFromISO, makeFill, metaDescription } from "./src/lib/derive.js";

// The CV is generated from the content on every build (scripts/build-cv.mjs) and on request in `npm run dev`
// (devCv below), so the Download CV button shows whenever site.json has a "cv" path.
const readJson = (file) => JSON.parse(readFileSync(new URL(`./src/content/${file}`, import.meta.url), "utf8"));
const site = readJson("site.json");
const seo = readJson("seo.json");
const hasCv = Boolean(site.cv);

// One date for every date-based fact ({years}, job durations, the footer year): the day of the build, not the day of
// the visit. The prerendered HTML and the browser then always agree, so React reuses the page instead of redrawing it,
// and the site and the CV (built in the same run) give the same numbers. The monthly rebuild
// (.github/workflows/build.yml) moves it on. scripts/lib/shared.mjs explains how the date is picked.
const BUILD_DATE = buildDate(seo);
const SITE_URL = siteUrl(seo);
const keepBuildDate = {
  name: "keep-build-date",
  apply: (config, env) => env.command === "build" && !env.isSsrBuild,
  generateBundle() {
    // Read by build-cv.mjs and prerender.mjs; dist/.vite is deleted at the end of the build, so it is never published.
    this.emitFile({ type: "asset", fileName: ".vite/build-date.txt", source: BUILD_DATE });
  },
};

// index.html is a template: the site address, name, share image and default description come from the content,
// so they are typed in one place. scripts/prerender.mjs then sets each page's own title, description and address.
const fillHtml = {
  name: "fill-index-html",
  transformIndexHtml: { order: "pre", handler(html) {
    const experience = readJson("experience.json");
    const fill = makeFill({ site, experience, credentials: readJson("credentials.json"), beyond: readJson("beyond.json") }, dateFromISO(BUILD_DATE));
    const home = site.seo.pages?.["/"] || {};
    const values = {
      SITE_URL,
      SITE_NAME: esc(site.name),
      SITE_TITLE: esc(fill(home.title || site.seo.title)),
      SITE_DESCRIPTION: esc(metaDescription(fill(home.description || site.seo.description))),
      SHARE_IMAGE: SITE_URL + seo.shareImage,
    };
    return html.replace(/%(SITE_URL|SITE_NAME|SITE_TITLE|SITE_DESCRIPTION|SHARE_IMAGE)%/g, (_, key) => values[key]);
  } },
};

// The email address is not in the pages or the JavaScript as plain text: it is removed from the bundled site.json
// and passed in reversed + base64-encoded, so simple scrapers reading the page or the JS don't find it
// (src/lib/email.js). It is still plain text in src/content/site.json in the repository, in the CV PDF and in the pages' structured data
// (added by scripts/prerender.mjs so that AI agents can find it).
const emailCode = Buffer.from([...(site.email || "")].reverse().join("")).toString("base64");
const stripEmail = {
  name: "strip-email",
  enforce: "pre",
  transform(code, id) {
    if (!id.replace(/\\/g, "/").endsWith("src/content/site.json")) return null;
    const data = JSON.parse(code);
    delete data.email;
    return { code: JSON.stringify(data), map: null };
  },
};

// `npm run dev` has no dist folder, so the CV is printed when someone asks for it, by the same script the build
// uses. The PDF is kept in memory until a file it is made from changes; nothing is written to the project.
const root = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(root, "src/content");
const cvScript = path.join(root, "scripts/build-cv.mjs");
const cvVersion = () =>
  [...readdirSync(contentDir).map((f) => path.join(contentDir, f)), path.join(root, "src/lib/derive.js"), path.join(root, "scripts/lib/shared.mjs"), cvScript]
    .map((f) => `${f}:${statSync(f).mtimeMs}`).join("|");

async function printCv() {
  const work = mkdtempSync(path.join(tmpdir(), "cv-dev-"));
  try {
    const out = path.join(work, "cv.pdf");
    await promisify(execFile)(process.execPath, [cvScript, `--out=${out}`], { cwd: root, env: { ...process.env, BUILD_DATE } });
    return readFileSync(out);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const devCv = {
  name: "dev-cv",
  apply: "serve",
  configureServer(server) {
    let cached = {}; // { version, pdf: Promise<Buffer> }
    server.middlewares.use(async (req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      let pdf;
      try {
        const { cv } = JSON.parse(readFileSync(path.join(contentDir, "site.json"), "utf8"));
        if (!cv || req.url.split("?")[0] !== cv) return next();
        const version = cvVersion();
        if (cached.version !== version) cached = { version, pdf: printCv() };
        pdf = await cached.pdf;
      } catch (e) {
        // A half-saved site.json only matters to the CV link; let Vite report it for everything else.
        if (!/\.pdf(\?|$)/i.test(req.url)) return next();
        cached = {};
        const reason = String(e.stderr || e.message).trim();
        server.config.logger.error(reason, { timestamp: true });
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
        return res.end(`The CV could not be generated.\n\n${reason}\n`);
      }
      res.writeHead(200, { "Content-Type": "application/pdf", "Content-Length": pdf.length, "Cache-Control": "no-store" });
      res.end(req.method === "HEAD" ? undefined : pdf);
    });
  },
};

export default defineConfig({
  plugins: [stripEmail, devCv, keepBuildDate, fillHtml, react()],
  define: {
    __HAS_CV__: JSON.stringify(hasCv),
    __EMAIL_CODE__: JSON.stringify(emailCode),
    __BUILD_DATE__: JSON.stringify(BUILD_DATE),
    __SITE_URL__: JSON.stringify(SITE_URL),
  },
});
