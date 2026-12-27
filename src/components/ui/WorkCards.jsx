import { useRef } from "react";
import { Link } from "react-router-dom";
import { Box, ChartColumn, Database, Flame, Layers, LayoutGrid, LockKeyhole, Settings, ShieldCheck, Sparkles, TrendingUp, Workflow, Zap } from "lucide-react";
import { caseId } from "../../lib/derive";
import useScene from "../../hooks/useScene";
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

// The illustration plays from "before" to "after" when its card scrolls into view.
function Scene({ name }) {
  const ref = useRef(null);
  const [t] = useScene(ref, { duration: 2600, threshold: 0.5 });
  return <div className="work-scene" ref={ref}><CaseScene name={name} t={t} /></div>;
}

// The card leans towards the mouse, with a light that follows it (WorkCards.css).
const lean = (e) => {
  if (e.pointerType !== "mouse") return;
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
  const set = (k, v) => e.currentTarget.style.setProperty(k, v);
  set("--rx", `${(0.5 - y) * 7}deg`); set("--ry", `${(x - 0.5) * 9}deg`); set("--mx", `${x * 100}%`); set("--my", `${y * 100}%`);
};
const settle = (e) => ["--rx", "--ry"].forEach((k) => e.currentTarget.style.setProperty(k, "0deg"));

// Selected work on Home. Each card opens its case study on Projects, where a slider shows what changed.
export default function WorkCards({ items }) {
  return (
    <ul className="work-cards">
      {items.map((c, i) => {
        const Mark = SCENE_ICONS[c.scene] || Layers;
        return (
          <li key={c.title} className="work-slot reveal">
            <div className={`work-card${i === FEATURED ? " is-featured" : ""}`} onPointerMove={lean} onPointerLeave={settle}>
            <div className="work-head">
              {c.scene && <Scene name={c.scene} />}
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
            </div>
          </li>
        );
      })}
    </ul>
  );
}
