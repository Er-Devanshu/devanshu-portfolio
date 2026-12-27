import { credentials } from "../lib/content";
import Letters from "../components/ui/Letters";
import usePageTitle from "../hooks/usePageTitle";
import CoverageMap from "../components/ui/CoverageMap";
import SectionTitle from "../components/ui/SectionTitle";
import "./CredentialsPage.css";

const firstYear = (period = "") => (String(period).match(/\d{4}/) || [""])[0];
const initials = (s = "") =>
  s.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
// Short name: the exam code when there is one (DP-600), otherwise the name without the issuer.
const label = (c) =>
  (c.name.match(/\(([A-Z]{2,4}-\d{2,4})\)/) || [])[1] ||
  c.name.replace(/^AWS Certified\s+/i, "").replace(/^Microsoft Certified:?\s*/i, "");
// The rest of the name under an exam code: "Fabric Analytics Engineer Associate (DP-600)" -> without the code.
const longName = (c) => (/^[A-Z]{2,4}-\d/.test(label(c)) ? c.name.replace(/\s*\([^)]*\)\s*$/, "") : "");

function BadgeArt({ cert, size, eager = false, priority = false }) {
  return cert.logo
    ? <img src={cert.logo} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : undefined} />
    : <span className="cr-mono" aria-hidden="true" style={{ width: size, height: size }}>{initials(cert.issuer)}</span>;
}

export default function CredentialsPage() {
  usePageTitle(credentials.title);
  const certs = credentials.certifications || [];
  const education = [...(credentials.education || [])].sort((a, b) => firstYear(b.period).localeCompare(firstYear(a.period)));
  // Up to seven badges stand in one row; more are shared out over even rows.
  const perRow = Math.ceil(certs.length / Math.ceil(certs.length / 7));
  // The largest bitmap badge in the hero is the page's largest paint: load it first.
  const lcpBadge = Math.max(0, certs.findIndex((c) => /\.(png|webp|jpe?g)$/i.test(c.logo || "")));

  return (
    <>
      <header className="cr-hero container">
        <div className="cr-hero-copy">
          <h1 aria-label={credentials.title}><Letters text={credentials.title} /></h1>
          {credentials.intro && <p className="cr-intro">{credentials.intro}</p>}
        </div>
        {certs.length > 0 && (
          <ul className="cr-shelf" aria-label="Certification badges" style={{ "--per-row": perRow }}>
            {certs.map((c, i) => (
              <li key={c.name} className={(i % perRow) % 2 ? "is-low" : undefined} style={{ "--i": i }}>
                <span className="cr-shelf-badge" title={c.name} role="img" aria-label={`${c.name}, ${c.issuer}`}>
                  <BadgeArt cert={c} size={160} eager priority={i === lcpBadge} />
                </span>
                <span className="cr-shelf-name" aria-hidden="true">{label(c)}</span>
              </li>
            ))}
          </ul>
        )}
      </header>

      {education.length > 0 && (
        <section className="surface-ivory section-ivory band cr-band" aria-labelledby="cr-edu">
          <div className="container">
          <SectionTitle id="cr-edu" heading="Degrees" />
          <ul className="cr-degrees">
            {education.map((e) => (
              <li key={e.institution + e.period} className="cr-degree card">
                <span className="cr-degree-year">{firstYear(e.period) || e.period}</span>
                <h3 className="cr-degree-name">{e.degree}</h3>
                <p className="cr-degree-place">{e.institution}</p>
                {e.note && <p className="cr-degree-note">{e.note}</p>}
              </li>
            ))}
          </ul>
          </div>
        </section>
      )}

      {certs.some((c) => c.areas?.length) && (
        <section className="band cr-band container" aria-labelledby="cr-map">
          <div className="cr-section-head">
            <SectionTitle id="cr-map" heading="What they *cover*" />
            <p className="cr-section-note">Pick a certification or a topic to follow the lines.</p>
          </div>
          <CoverageMap certs={certs} label={label} longName={longName} renderBadge={(c) => <BadgeArt cert={c} size={60} />} />
        </section>
      )}

    </>
  );
}
