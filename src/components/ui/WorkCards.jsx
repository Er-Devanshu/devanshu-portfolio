import { Link } from "react-router-dom";
import { Box, ChartColumn, Database, Flame, Layers, LayoutGrid, LockKeyhole, Settings, ShieldCheck, Sparkles, TrendingUp, Workflow, Zap } from "lucide-react";
import { caseId } from "../../lib/derive";
import CaseScene from "./CaseScenes";
import CountUp from "./CountUp";
import "./WorkCards.css";

// The icon beside the company name, chosen by the case study's "scene".
const SCENE_ICONS = { latency: Layers, merge: Database, secure: ChartColumn, forecast: TrendingUp, fraud: ShieldCheck };

// Small icons for known tools; any other tag is shown as plain text.
const TAG_ICONS = {
  "Microsoft Fabric": LayoutGrid, "Real-time": Zap, "Anomaly detection": ShieldCheck, "Data engineering": Settings,
  "Fabric Data Agent": Sparkles, "Power BI": ChartColumn, Tableau: Workflow, "RLS / CLS / OLS": LockKeyhole, PyTorch: Flame, Greykite: Box,
};

const small = { size: 17, "aria-hidden": true, focusable: "false" };

// The second card is featured: an orange-lit panel that anchors the row, as in the reference.
const FEATURED = 1;

// The title with its "accent" words in orange.
function Title({ title, accent }) {
  const at = accent ? title.indexOf(accent) : -1;
  if (at < 0) return title;
  return <>{title.slice(0, at)}<em>{accent}</em>{title.slice(at + accent.length)}</>;
}

// Selected work on Home. Each card shows the same illustration as its case study on Projects, in its finished
// "after" state, and opens that case study, where a slider shows what changed.
export default function WorkCards({ items }) {
  return (
    <ul className="work-cards">
      {items.map((c, i) => {
        const Mark = SCENE_ICONS[c.scene] || Layers;
        return (
          <li key={c.title} className={`work-card reveal${i === FEATURED ? " is-featured" : ""}`}>
            <div className="work-head">
              {c.scene && <div className="work-scene"><CaseScene name={c.scene} t={1} /></div>}
              <span className="work-badge" aria-hidden="true"><Mark size={22} strokeWidth={1.7} /></span>
            </div>
            <div className="work-text">
              <p className="work-meta">{c.company} · {c.year}</p>
              <h3><Link to={`/projects#${caseId(c.title)}`}><Title title={c.title} accent={c.accent} /></Link></h3>
              <p className="work-problem">{c.problem}</p>
            </div>
            {c.tags?.length > 0 && (
              <ul className="work-tags" aria-label="Tools and skills">
                {c.tags.map((tag) => { const T = TAG_ICONS[tag]; return <li key={tag}>{T && <T {...small} />}{tag}</li>; })}
              </ul>
            )}
            <div className="work-foot">
              {c.result && (
                <p className="work-result"><span className="work-value"><CountUp value={c.result.value} /></span>{" "}<span className="work-label">{c.result.label}</span></p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
