import { experience, fill, buildDate } from "../lib/content";
import CountUp from "../components/ui/CountUp";
import SectionTitle from "../components/ui/SectionTitle";
import usePageTitle from "../hooks/usePageTitle";
import "./ExperiencePage.css";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// "Jan 2022 – Jan 2026" or "Jul 2026 – Present" -> month indexes (end inclusive).
// The content check (scripts/validate-content.mjs) guarantees this format.
// "Present" counts up to the build date, so the prerendered page and the browser always agree.
const nowMonth = () => buildDate.getFullYear() * 12 + buildDate.getMonth();
function toMonth(part) {
  if (/^(present|now|current)$/i.test(part.trim())) return nowMonth();
  const [mon, year] = part.trim().split(/\s+/);
  const m = MONTHS.indexOf((mon || "").slice(0, 3).toLowerCase());
  return Number.isFinite(Number(year)) && m >= 0 ? Number(year) * 12 + m : nowMonth();
}
function parsePeriod(period) {
  const [a, b] = period.split(/\s*[–-]\s*/);
  const start = toMonth(a);
  return { start, end: Math.max(start, toMonth(b ?? a)) + 1 };
}

// "3 yrs 2 mos", "10 mos"
function duration(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? "s" : ""}`);
  if (m) parts.push(`${m} mo${m > 1 ? "s" : ""}`);
  return parts.join(" ") || "1 mo";
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const roles = experience.roles.map((r, i) => {
  const p = parsePeriod(r.period);
  return { ...r, ...p, id: `role-${i}-${slug(r.company)}`, months: p.end - p.start };
});
const latest = roles.reduce((a, b) => (b.start > a.start ? b : a));

// Outcomes: the number leads and its label sits under it (the label comes first in the HTML for screen readers).
function Results({ items }) {
  return (
    <dl className="xp-outcomes" aria-label="Results">
      {items.map((m) => (
        <div key={m.value + m.label} className="xp-outcome">
          <dt className="xp-outcome-label">{m.label}</dt>
          <dd className="xp-outcome-value"><CountUp value={m.value} /></dd>
        </div>
      ))}
    </dl>
  );
}

// "Jan 2022 – Jan 2026" -> ["2022", "26"]; same year -> ["2021"]
function yearSpan(r) {
  const a = Math.floor(r.start / 12);
  const b = Math.floor((r.end - 1) / 12);
  return a === b ? [String(a)] : [String(a), String(b).slice(2)];
}

function Role({ r }) {
  const [from, to] = yearSpan(r);
  return (
    <li className={`xp-entry${r === latest ? " is-latest" : ""}`}>
      <div className="xp-side">
        <p className="xp-years" aria-hidden="true">
          {from}{to && <><span className="xp-years-dash">–</span>{to}</>}
        </p>
        <p className="xp-meta">
          <span className="xp-company">{r.company}</span>
          <span>{r.period}</span>
          <span className="xp-duration">{duration(r.months)}</span>
        </p>
      </div>
      <div className="xp-body">
        <h3 id={r.id} tabIndex={-1} className="xp-title">{r.role}</h3>
        <p className="xp-meta xp-meta-inline">
          <span className="xp-company">{r.company}</span>
          <span className="xp-sep xp-sep-first" aria-hidden="true">/</span>
          <span>{r.period}</span>
          <span className="xp-sep" aria-hidden="true">/</span>
          <span>{duration(r.months)}</span>
        </p>
        {r.summary && <p className="xp-lede">{r.summary}</p>}
        <ul className="xp-points">
          {r.highlights.map((h, i) => <li key={i}>{h}</li>)}
        </ul>
      </div>
      {r.impact?.length > 0 && (
        <div className="xp-results card">
          <p className="xp-results-label" aria-hidden="true">Results</p>
          <Results items={r.impact} />
        </div>
      )}
    </li>
  );
}

export default function ExperiencePage() {
  usePageTitle(experience.title);
  const earlier = roles.filter((r) => r !== latest);
  return (
    <>
      <header className="xp-hero container">
        <h1>{experience.title}</h1>
        <p className="xp-intro">{fill(experience.intro)}</p>
      </header>

      <section className="surface-ivory section-ivory band xp-band" aria-labelledby="xp-now">
        <div className="container">
          <SectionTitle id="xp-now" heading="Current *role*" />
          <ol className="xp-list">
            <Role r={latest} />
          </ol>
        </div>
      </section>

      {earlier.length > 0 && (
        <section className="band xp-band" aria-labelledby="xp-before">
          <div className="container">
            <SectionTitle id="xp-before" heading="Earlier *roles*" />
            <ol className="xp-list">
              {earlier.map((r) => <Role key={r.id} r={r} />)}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}
