import { useEffect, useRef, useState } from "react";
import usePlay from "../../hooks/usePlay";
import SectionTitle from "../ui/SectionTitle";
import HelpArt from "./HelpArt";
import "./HelpArt.css";
import "./BuildList.css";

function Row({ item, index, open, play, onOpen }) {
  const [t, setT] = usePlay(open && play);
  // Moving the mouse across the drawing runs it forwards and backwards.
  const scrub = (e) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setT(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  return (
    <li className="build-row" data-open={open || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}>
      <div className="container build-inner">
        <h3>
          <button type="button" aria-expanded={open} aria-controls={`build-${index}`} onClick={onOpen}><span>{item.word}</span></button>
        </h3>
        <div id={`build-${index}`} className="build-slot">
          <div className="build-card">
            <div className="build-art" onPointerMove={scrub} onPointerLeave={() => setT(1)}><HelpArt index={index} t={t} /></div>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <ul aria-label="Tools and topics">{item.tools.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </div>
    </li>
  );
}

// Contact: my services as giant words. One is always open: it floods with orange and swings out a card with a live drawing.
export default function BuildList({ help }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <section className="build" aria-labelledby="build-title">
      <div className="container"><SectionTitle id="build-title" heading={help.heading} /></div>
      <ul ref={ref} className="build-list">
        {help.items.map((item, i) => <Row key={item.word} item={item} index={i} open={i === active} play={seen} onOpen={() => setActive(i)} />)}
      </ul>
    </section>
  );
}
