[← Back to the main README](../README.md)

# `.github/` — automation on GitHub

> **What happens here:** a push to `main` is checked, built and published to the `hostinger` branch.

This folder tells GitHub what to do automatically. Nothing here runs on the website itself.

## Files

| File | What it does |
|---|---|
| `workflows/build.yml` | Builds and checks the site on every push to `main`, on pull requests (check only) and on the 1st and 10th of each month; keeps the result as a "site" zip and on the `hostinger` branch |
| `dependabot.yml` | Opens pull requests to keep npm packages and GitHub Actions up to date |

## `workflows/build.yml` — build and publish

**When it runs:** on every push to `main`; on pull requests to `main` (build and checks only, nothing is published);
on the 1st and 10th of each month at 06:00 IST (`schedule`), so the years of experience and job durations, which are
worked out on the build date, move on; and manually from the **Actions** tab ("Run workflow").
A newer run on the same branch cancels an older one (`concurrency`).

**Job 1 — `build` (read-only permissions)**

1. **Check out code** with `persist-credentials: false` (the token is not left on disk).
2. **Set up Node 22** with npm caching.
3. **`npm ci`** — installs the exact versions in `package-lock.json`.
4. **`npm run lint`** — ESLint must pass.
5. **`npm run build`** — runs, in order:
   - `scripts/validate-content.mjs` (stops everything if content is broken),
   - `vite build --manifest` (creates `dist/`),
   - `scripts/build-cv.mjs` (generates the CV PDF from the content with the runner's pre-installed Google Chrome),
   - `scripts/prerender.mjs` (one finished HTML file per page, 404, sitemap, llms.txt).
6. **Upload `dist/`** as the **site** artifact (kept 30 days, hidden files like `.htaccess` included). It can also be uploaded to Hostinger by hand.

**Job 2 — `publish` (write permission, runs only if job 1 passed, never for pull requests)**

1. Downloads the `dist/` artifact.
2. Uses `peaceiris/actions-gh-pages` to commit `dist/` to the **`hostinger`** branch on top of the previous build
   (`force_orphan: false`, so older builds stay in the history for a rollback). Hidden files such as `.htaccess` are included because the artifact upload uses `include-hidden-files: true`; `enable_jekyll: true` only stops the action adding a `.nojekyll` file, which doesn't matter for Hostinger.
3. Hostinger's Git deployment pulls this branch (see *Publishing* in the main README).

**Security choices**

- Every action is pinned to an **exact commit SHA** (the version is in a comment), so a moved or hijacked tag cannot
  change what runs. Dependabot updates the pins.
- The default permission is `contents: read`; only the small publish job gets `contents: write`, and it only writes
  the `hostinger` branch.
- Pull requests (including from forks) only run the read-only build job; the publish job is skipped. No secrets are
  used other than GitHub's built-in `GITHUB_TOKEN`.

**If it fails:** open the run in the **Actions** tab. A content mistake is reported by name, e.g.
`experience.json roles[0]: period "Feb 2026 - Now" must look like "Jan 2022 – Jan 2026" or "Jul 2026 – Present"`.
Fix the file and push again; the live site is untouched until a build succeeds.

## `dependabot.yml`

Checks monthly for new versions of npm packages (up to 5 open pull requests at a time) and of the pinned GitHub Actions, and opens a pull request for each. It never merges anything on its own.
Review and merge them like any other change; the build runs on the result.
