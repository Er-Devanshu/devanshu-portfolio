import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import Architecture from "./Architecture";
import "./ArchitectureDialog.css";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The project card grows into this panel: a plain sheet scales up from the card's place, then the content fades in.
export default function ArchitectureDialog({ item: c, from, onClose }) {
  const dialog = useRef(null), sheet = useRef(null), body = useRef(null), closing = useRef(false);
  const cardPlace = useCallback(() => {
    const a = from.getBoundingClientRect(), b = dialog.current.getBoundingClientRect();
    return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  }, [from]);
  useLayoutEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.querySelector(".ad-close").focus({ preventScroll: true });
    if (still()) return;
    sheet.current.animate([{ transform: cardPlace() }, { transform: "none" }], { duration: 480, easing: EASE, fill: "backwards" });
    body.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 180, fill: "backwards" });
  }, [cardPlace]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const end = () => { dialog.current?.close(); onClose(); from.querySelector(".cs-open")?.focus({ preventScroll: true }); };
    if (still()) { end(); return; }
    body.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
    sheet.current.animate([{ transform: "none" }, { transform: cardPlace() }], { duration: 300, easing: EASE, fill: "forwards" }).finished.then(end, end);
  }, [cardPlace, from, onClose]);
  useEffect(() => {
    const d = dialog.current, onCancel = (e) => { e.preventDefault(); close(); };
    d.addEventListener("cancel", onCancel);
    return () => d.removeEventListener("cancel", onCancel);
  }, [close]);

  return (
    <dialog ref={dialog} className="ad section-ivory" aria-labelledby="ad-title" onClick={(e) => { if (e.target === dialog.current) close(); }}>
      <div ref={sheet} className="ad-sheet" aria-hidden="true" />
      <div ref={body} className="ad-body">
        <button type="button" className="ad-close" aria-label="Close" onClick={close}><X size={22} aria-hidden="true" /></button>
        <h2 id="ad-title">{c.title}</h2>
        <p className="ad-meta">{c.company}, {c.year}</p>
        <Architecture columns={c.architecture} />
        <dl className="ad-story">
          <div><dt>Problem</dt><dd>{c.problem}</dd></div>
          <div><dt>What I did</dt><dd>{c.did}</dd></div>
          {c.result && <div><dt>Result</dt><dd><strong>{c.result.value}</strong> {c.result.label}</dd></div>}
        </dl>
      </div>
    </dialog>
  );
}
