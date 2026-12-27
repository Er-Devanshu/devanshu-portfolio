import { useEffect, useRef, useState } from "react";
import "./CoverageMap.css";

const BAND = 13; // room for one ribbon at a certification or topic, in pixels
const curve = (y1, y2) => `C 480 ${y1} 520 ${y2} 1000 ${y2}`;

// What the certifications cover, drawn as a flow: certifications on the left, topics on the right, a ribbon for each link.
// Pointing at either side (or tapping it) lights up its ribbons and everything at the other end.
// Positions come from the number of entries alone, so the map grows by itself and is ready in the server's HTML.
export default function CoverageMap({ certs, renderBadge, label, longName }) {
  const root = useRef(null);
  const touched = useRef(false);
  const [picked, setPicked] = useState(null);
  const [over, setOver] = useState(null);
  const active = over ?? picked;

  // Topics stand close to the certifications that lead to them, so fewer ribbons cross.
  const middle = (area) => {
    const at = certs.flatMap((c, i) => (c.areas?.includes(area) ? [i] : []));
    return at.reduce((a, b) => a + b, 0) / at.length;
  };
  const areas = [...new Set(certs.flatMap((c) => c.areas || []))].sort((a, b) => middle(a) - middle(b));
  const height = Math.max(certs.length * 78, areas.length * 82);

  const links = certs.flatMap((c, i) => areas.flatMap((area, j) => (c.areas?.includes(area) ? [{ c, i, area, j }] : [])));
  // Ribbons that share an end lie side by side there.
  const lane = (link, key, rows, order) => {
    const mates = links.filter((l) => l[key] === link[key]).sort((a, b) => a[order] - b[order]);
    return ((link[key] + 0.5) / rows) * height + (mates.indexOf(link) - (mates.length - 1) / 2) * BAND;
  };
  const isLit = (l) => active === `c:${l.c.name}` || active === `a:${l.area}`;
  const lit = links.filter(isLit);
  const litCert = (c) => lit.some((l) => l.c === c);
  const litArea = (a) => lit.some((l) => l.area === a);

  // When the map comes into view, the first three certifications light up one after another to show how it works.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timers = [];
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const show = [...certs.slice(0, 3).map((c) => `c:${c.name}`), null];
      show.forEach((name, i) => timers.push(setTimeout(() => { if (!touched.current) setPicked(name); }, 700 + i * 1300)));
    }, { rootMargin: "-35% 0px -35% 0px" });
    io.observe(root.current);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [certs]);

  const node = (key) => ({
    type: "button",
    "aria-pressed": picked === key,
    onPointerEnter: (e) => { if (e.pointerType === "mouse") { if (!touched.current) setPicked(null); touched.current = true; setOver(key); } },
    onClick: () => { const first = !touched.current; touched.current = true; setPicked((p) => (p === key && !first ? null : key)); },
  });

  return (
    <div ref={root} className="cmap" data-active={active ? "" : undefined} style={{ "--h": `${height}px` }} onPointerLeave={() => setOver(null)}>
      <ul className="cmap-certs" aria-label="Certifications">
        {certs.map((c) => (
          <li key={c.name}>
            <button {...node(`c:${c.name}`)} className="cmap-cert" data-lit={litCert(c) ? "" : undefined}>
              {renderBadge(c)}
              <span className="cmap-text"><strong>{label(c)}</strong><span>{longName(c) || c.issuer}</span></span>
              <span className="visually-hidden">covers {(c.areas || []).join(", ")}</span>
            </button>
          </li>
        ))}
      </ul>

      <svg className="cmap-flow" viewBox={`0 0 1000 ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="cmap-rest" gradientUnits="userSpaceOnUse" x1="0" x2="1000"><stop offset="0" stopColor="#f1ebe2" stopOpacity="0.05" /><stop offset="1" stopColor="#ef9148" stopOpacity="0.34" /></linearGradient>
          <linearGradient id="cmap-lit" gradientUnits="userSpaceOnUse" x1="0" x2="1000"><stop offset="0" stopColor="#f6a35f" /><stop offset="1" stopColor="#ef9148" /></linearGradient>
        </defs>
        {links.map((l) => {
          const y1 = lane(l, "i", certs.length, "j");
          const y2 = lane(l, "j", areas.length, "i");
          const d = `M 0 ${y1} ${curve(y1, y2)}`;
          return (
            <g key={l.c.name + l.area} className="cmap-link" data-lit={isLit(l) ? "" : undefined}>
              <path className="cmap-band" d={d} />
              <path className="cmap-pulse" d={d} />
            </g>
          );
        })}
      </svg>

      <ul className="cmap-areas" aria-label="Topics">
        {areas.map((area) => {
          const from = links.filter((l) => l.area === area);
          return (
            <li key={area}>
              <button {...node(`a:${area}`)} className="cmap-area" data-lit={litArea(area) ? "" : undefined} style={{ "--size": Math.min(1.5, 0.85 + from.length * 0.15) }}>
                {area}
                <span className="visually-hidden">: {from.map((l) => label(l.c)).join(", ")}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
