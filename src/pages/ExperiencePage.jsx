import { experience, fill, buildDate } from "../lib/content";
import CountUp from "../components/ui/CountUp";
import Letters from "../components/ui/Letters";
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

const shortName = (name) => name.replace(/[\s,]+(Pvt\.?\s*Ltd\.?|Ltd\.?|Inc\.?|LLC|LLP)$/i, "");
const years = (r) => {
  const a = Math.floor(r.start / 12);
  const b = Math.floor((r.end - 1) / 12);
  return a === b ? String(a) : `${a}–${String(b).slice(2)}`;
};

// The career as a timeline chart, oldest job first: every bar sits on its real months and links to the job.
const FIRST = Math.floor(Math.min(...roles.map((r) => r.start)) / 12);
const YEARS = Array.from({ length: Math.ceil(Math.max(...roles.map((r) => r.end)) / 12) - FIRST }, (_, i) => FIRST + i);
const SPAN = YEARS.length * 12;
const share = (months) => `${(months / SPAN) * 100}%`;
const chartName = (name) => shortName(name).replace(/ Business Solutions$/, "");

function CareerChart() {
  return (
    <div className="xp-chart">
      <div className="xp-chart-years" aria-hidden="true">{YEARS.map((y) => <span key={y}><b>{y}</b></span>)}</div>
      <ol>
        {[...roles].sort((a, b) => a.start - b.start).map((r, i) => (
          <li key={r.id} style={{ "--i": i }} className={r === latest ? "is-latest" : undefined}>
            <a href={`#${r.id}`}>
              <span className="xp-chart-job"><strong>{chartName(r.company)}</strong> {r.role}<span className="visually-hidden">, {r.period}</span></span>
              <span className="xp-chart-track" aria-hidden="true"><i style={{ left: share(r.start - FIRST * 12), width: share(r.months) }} /></span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Role({ r }) {
  return (
    <section className={`xp-role${r === latest ? " surface-ivory section-ivory" : ""}`} aria-labelledby={r.id}>
      <div className="container xp-grid">
        <div className="xp-side">
          <p className="xp-years" aria-hidden="true">{years(r)}</p>
          <p className="xp-company">{r.company}</p>
          <p className="xp-period">{r.period} ({duration(r.months)})</p>
        </div>
        <div className="xp-body">
          <h2 id={r.id} tabIndex={-1} className="xp-title">{r.role}</h2>
          {r.summary && <p className="xp-lede">{r.summary}</p>}
          {r.impact?.length > 0 && (
            <dl className="xp-outcomes" aria-label="Results">
              {r.impact.map((m) => (
                <div key={m.value + m.label}><dt>{m.label}</dt><dd><CountUp value={m.value} /></dd></div>
              ))}
            </dl>
          )}
          <ul className="xp-points">{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

export default function ExperiencePage() {
  usePageTitle(experience.title);
  return (
    <>
      <header className="xp-hero container">
        <h1 aria-label={experience.title}><Letters text={experience.title} /></h1>
        <p className="xp-intro">{fill(experience.intro)}</p>
        <CareerChart />
      </header>
      {[latest, ...roles.filter((r) => r !== latest)].map((r) => <Role key={r.id} r={r} />)}
    </>
  );
}
