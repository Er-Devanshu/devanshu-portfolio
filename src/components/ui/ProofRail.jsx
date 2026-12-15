import { site, statValue } from "../../lib/content";
import SmartLink from "./SmartLink";
import Icon from "./Icon";
import CountUp from "./CountUp";
import "./ProofRail.css";

// Career-scale credibility only. The per-project results ($200K, 600+ hours, …) are deliberately NOT repeated here:
// they already headline each Selected work card below, and showing the same numbers twice reads as padding.
// These vanity counts stay in site.json but out of the rail.
const LEFT_OUT = new Set(["Processes improved at TTEC", "GitHub repositories", "Tableau vizzes"]);

function Stat({ stat }) {
  const body = (
    <>
      <span className="proof-value"><CountUp value={statValue(stat.value)} /></span>
      <span className="proof-label">
        {stat.icon && <Icon name={stat.icon} size={20} className="proof-icon" />}
        {stat.label}
      </span>
      {stat.url && <Icon name="external" size={16} className="proof-arrow" />}
    </>
  );
  return (
    <li className="proof-item">
      {stat.url ? <SmartLink to={stat.url} className="proof-cell">{body}</SmartLink> : <div className="proof-cell">{body}</div>}
    </li>
  );
}

export default function ProofRail() {
  const stats = (site.stats || []).filter((s) => !LEFT_OUT.has(s.label));
  if (!stats.length) return null;
  return (
    <section className="proof" aria-label="At a glance">
      <ul className="container proof-list">
        {stats.map((s) => <Stat key={s.label} stat={s} />)}
      </ul>
    </section>
  );
}
