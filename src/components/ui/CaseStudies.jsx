import { useRef } from "react";
import { caseId } from "../../lib/derive";
import useScene from "../../hooks/useScene";
import CaseScene from "./CaseScenes";
import CountUp from "./CountUp";
import "./CaseStudies.css";

function CaseVisual({ item }) {
  const ref = useRef(null);
  const [t, scrub] = useScene(ref);
  const caption = t < 0.5 ? item.before : item.after;
  return (
    <div className="cs-visual" ref={ref}>
      <CaseScene name={item.scene} t={t} />
      <p className="cs-caption" data-after={t >= 0.5 || undefined}>{caption}</p>
      <div className="cs-scrub">
        <span aria-hidden="true">Before</span>
        <input
          type="range" min="0" max="100" step="1" value={Math.round(t * 100)}
          onChange={(e) => scrub(Number(e.target.value) / 100)}
          style={{ "--p": `${Math.round(t * 100)}%` }}
          aria-label={`Before and after: ${item.title}`} aria-valuetext={`${t < 0.5 ? "Before" : "After"}: ${caption}`}
        />
        <span aria-hidden="true">After</span>
      </div>
    </div>
  );
}

// Client work told as problem -> result (Projects), each with a scene to drag from before to after.
export default function CaseStudies({ items = [] }) {
  if (!items.length) return null;

  return (
    <ol className="cs-cards">
      {items.map((c) => (
        <li key={c.title} id={caseId(c.title)} className="cs-card" tabIndex={-1}>
          {c.scene && <CaseVisual item={c} />}
          <div className="cs-body">
            <div className="cs-copy">
              <p className="cs-meta">{c.company} · {c.year}</p>
              <h3 className="cs-title">{c.title}</h3>
              <p className="cs-problem">{c.problem}</p>
            </div>
            {c.result && (
              <p className="cs-result">
                <span className="cs-result-value"><CountUp value={c.result.value} /></span>{" "}
                <span className="cs-result-label">{c.result.label}</span>
              </p>
            )}
            {c.tags?.length > 0 && (
              <ul className="cs-tags" aria-label="Tools and skills">
                {c.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
