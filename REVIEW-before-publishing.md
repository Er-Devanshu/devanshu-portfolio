# Full review before publishing (15 Dec 2026)

Five separate reviewers checked the site and only reported problems; nothing was changed. They covered design, content and CV, SEO and paid search, accessibility and speed, and code and release. Their evidence (screenshots, measurements, scripts) is in
`/private/tmp/claude-501/s/190212635296/scratchpad/review/`.

**Verdict: not ready to publish.** Four of the five reviewers said no. Only accessibility and speed passed.

Items marked **(you)** need your input or facts only you have. Everything else I can fix.

---

## 1. Blockers: fix before publishing

| # | Issue | Area | Fix |
|---|---|---|---|
| 1 | **The Home "Selected work" pictures (mountain, building, wave, laptop) have nothing to do with your work.** I made them myself, copying the look of your reference image, and that was my mistake. | Design | Use the illustration of the same project from the Projects page (latency alerts, two sources joined, secured report, forecast). Or use real, anonymised screenshots of your own dashboards **(you)**. |
| 2 | **This folder is not in git and differs from your GitHub repo.** The repo was last updated on 25 Nov: 5 of 6 core files differ and 21 new files exist only here. A mistake could lose three weeks of work. | Code | Copy this folder over a fresh clone of your repo, review the changes and commit **(needs your OK to push)**. |
| 3 | **"…20% revenue growth last quarter"** (Experience and CV). There is no date, so "last quarter" goes out of date, and "fed initiatives tied to" sounds like a stretch. | Content | Give a fixed period and say what you owned, or remove it **(you)**. |
| 4 | **"Open to full-time, part-time, freelance and consulting work" sits right under "at Aegis Soft Tech"** in the Home hero. Your current employer will see it. | Content | Show availability only on Contact, or drop the company name from the hero **(you decide)**. |
| 5 | **The Contact photo may not look like the same person as on Home and About.** The reviewer flagged that the hair, glasses and face look different. | Design | Check it yourself; if needed, use a photo from the same shoot as Home or About **(you)**. |

## 2. Major

**Content**
- Your numbers have no baseline: 600+ hours a month, 20% more accurate, 30% less risk, 50% less effort, $200K a year. Add the measure and the starting point, for example "forecast error 18% → 14%" **(you)**.
- "80% faster issue resolution" and "35%+ faster alert response" for the same job look like a contradiction. Explain how they relate or keep one **(you)**.
- The Home stats point to weak proof. "35 processes improved at TTEC" is from 2018–21, and "80+ GitHub repositories" includes learning repos. Replace them with $200K, 600+ hours or your community reach.
- The tagline promises "AI agents that business teams use every day", but the only public proof is DataPilot. Add an agent or RAG case study, or soften the line **(you)**.
- Testimonials:
  - Two of the people never worked with you: Omowumi met you at an event, and Priyanshi had one conversation.
  - Priyanka's quote starts with a broken sentence and ends with an emoji.
  - None of them says how the person worked with you.
  - Keep the strongest ones, say how each knows you, and fix the grammar **(you)**.
- Communities and certifications have no proof: no member counts, events, credential IDs or Credly links **(you)**.
- Nothing tells a freelance client what they can hire you for. There are no services, no "how we start" and no notice period.

**Design**
- **Projects:** the client case studies, which are your strongest proof, come after 9 side projects, about 4,400 px down. The "Client work" filter shows 1 but there are 5 cases, and the latency project appears twice. Put client work first and remove the duplicate.
- **Projects:** several side projects are well-known tutorial datasets (credit card fraud, bank churn, TripAdvisor reviews). Cut or demote them **(you decide)**.
- Pages were redesigned at different times and no longer look like one site. Headings come in 5 sizes, and there are 3 different card styles. Use one heading style and one card style everywhere.
- Only Home has a light section, so Experience, Beyond Code and Credentials all look alike. Give each long page one light section.
- Experience leaves about a third of the screen empty at desktop width, and it reads like a printed CV.
- About shows the skills twice, as a list in a box and again as the wheel, and the wheel's labels are small and rotated.

**SEO and paid search**
- There is no analytics or conversion tracking, and the security settings would block it anyway. A Google Ads campaign could not measure contact clicks. Add GA4 with contact, LinkedIn and CV click events and allow it in the security policy **(you: do you want Google Analytics, and a cookie banner?)**.
- No page targets what clients search for. "Microsoft Fabric consultant", "Power BI consultant" and "Data & AI lead" appear nowhere. Contact has only 85 words, which makes it a weak landing page for ads.
- Google Search Console and Bing are not verified **(you: add the DNS record at Hostinger, or send me the codes)**.

**Code and release**
- The years of experience and job lengths only update when the site is rebuilt. From 1 Jan 2027 every page will redraw itself after loading, and from 9 Feb 2027 the site will say 9+ years while the CV still says 8+. Add a monthly automatic rebuild.
- The README says your email is never published in plain text. In fact it is in plain text in the public GitHub repo and in the CV PDF. Correct the README, or make the repo private **(you decide)**.
- Hostinger runs LiteSpeed, not Apache. Some of the `.htaccess` rules and the http → https redirect (currently 2 hops) can only be checked after deploy.

**Accessibility**
- On phones, after you open the menu, pressing Tab jumps out of the menu. Move focus into the menu when it opens.

## 3. Minor (polish)

- Projects: the count on the active filter has too little contrast (4.25:1, needs 4.5:1). Each card heading also includes the hidden words "(opens in a new tab)".
- The testimonial buttons' spoken names don't match their visible text. The list of names is cut off on tablet and phone ("Priyanka Kha…").
- The skills wheel's group rings work only with a mouse.
- Images are bigger than they need to be:
  - The logo is 18 KB where about 2 KB would do; switch to SVG.
  - Credentials badges could save about 92 KB.
  - Phones download 1199px portraits for a slot about 320px wide.
  - The AWS badge looks soft on retina screens.
- About 125–150 KB of JavaScript on each page is never used.
- The favicon, og-image, manifest and robots.txt get no cache time.
- The availability wording differs between places ("part-time" is missing in the SEO text and llms.txt).
- "Er." is used in some places and not in others.
- Repeated phrases: "from the first conversation to the version running in production" and "travel, banking, finance and e-commerce" (4 times).
- Generic wording: "A journey of growth & impact", "What I bring to the table", and skill descriptions that read like a glossary.
- The journey timeline puts corporate work before the M.Tech, which looks out of order.
- The signature on phones is right-aligned while everything else is left-aligned.
- Hyphens in the serif headings look spaced out ("Real - time").
- The six community banners on Beyond Code clash in style, and some text in them is unreadable.
- The 404 page is plain.
- CV:
  - Result bullets repeat the job bullets.
  - Spark, Prophet and Greykite are missing from the skills.
  - The "Professional skills" section adds little.
- Structured data:
  - "Er." appears twice in the name.
  - The image is the share banner, not your photo.
- The Home description is 159 characters and may be cut off in search results.
- The Medium link and the Fabric community link block automated checks, so check them in a browser **(you)**. The Fabric link is spelled "Microsft".
- llms.txt has no charset, so the dashes may show garbled.
- Code:
  - The content checker reads names out of other code files with fragile patterns.
  - Some logic is written in more than one place.
  - Some facts, such as "Gujarat" and "open to relocation", are typed into the code instead of the content files.
  - There are leftover empty fields.
  - The build scripts aren't linted.
  - There are no licence notes for fonts and images.
  - Some README statements are out of date.
  - The automatic checks don't run on pull requests.

## 4. When you publish (not an issue)

The live domain shows the old February site until you upload the new one; that is the plan. When you upload, use the contents of `dist/` (including the hidden `.htaccess`), then check /about, /robots.txt and /sitemap.xml on www.devanshutayal.com and clear the Hostinger CDN cache.

## 5. What passed

- **Speed:** Lighthouse Performance is 99–100 on every page on a simulated phone, with LCP 1.1–2.2 s and no layout shift.
- **Accessibility:** 100 on every page except Projects (96). Focus is always visible, text contrast passes, reduced motion is respected, and there is no sideways scrolling at 320 px or at 200% zoom.
- **Code:**
  - Lint passes, and there are 0 dependency vulnerabilities.
  - There are no console or hydration errors on any page, and no security policy violations.
  - Your email is not in the website's pages.
- **SEO basics:** every page has a unique title and description, canonical URLs, one H1 and alt text. The sitemap, robots.txt, share image and favicons are all fine.
- **Content:** your dates, years, team size and number of communities are consistent across the site and the CV. The CV matches the site.
