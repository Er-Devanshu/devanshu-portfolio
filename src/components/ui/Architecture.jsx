// A simplified architecture diagram from projects.json → caseStudies[].architecture: columns of boxes, left to right
// (top to bottom on phones). Data blocks travel along the lines when it opens.
function draw(cols, vertical) {
  const W = vertical ? 320 : 960, H = vertical ? cols.length * 108 - 44 : 250;
  const bw = vertical ? 0 : 178, bh = 64;
  const boxes = cols.map((col, i) => col.map((label, j) => {
    if (vertical) {
      const gap = 10, w = (W - gap * (col.length - 1)) / col.length;
      return { label, x: j * (w + gap), y: i * 108, w, h: bh };
    }
    const total = col.length * bh + (col.length - 1) * 22;
    return { label, x: (i * (W - bw)) / (cols.length - 1), y: (H - total) / 2 + j * (bh + 22), w: bw, h: bh };
  }));
  const lines = boxes.slice(0, -1).flatMap((col, i) => col.flatMap((a) => boxes[i + 1].map((b) => {
    const [x1, y1, x2, y2] = vertical ? [a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y] : [a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return { i, d: vertical ? `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}` : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` };
  })));
  return { W, H, boxes, lines };
}
const wrap = (text, max) => text.split(" ").reduce((rows, w) => {
  const last = rows[rows.length - 1];
  if (last && `${last} ${w}`.length <= max) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w);
  return rows;
}, []);

function Svg({ flow, vertical }) {
  const { W, H, boxes, lines } = draw(flow, vertical);
  return (
    <svg className={vertical ? "arch arch--v" : "arch arch--h"} viewBox={`-2 -2 ${W + 4} ${H + 4}`} aria-hidden="true" focusable="false">
      {lines.map((l, n) => (
        <g key={n}><path className="arch-line" d={l.d} /><rect className="arch-pack" x="-6" y="-4" width="12" height="8" style={{ offsetPath: `path("${l.d}")`, animationDelay: `${500 + l.i * 420}ms` }} /></g>
      ))}
      {boxes.map((col, i) => col.map((b) => {
        const rows = wrap(b.label, b.w < 120 ? 11 : 19);
        return (
          <g key={b.label} className={`arch-box${i === 2 ? " is-core" : ""}`} style={{ animationDelay: `${160 + i * 90}ms` }}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" />
            <text textAnchor="middle" x={b.x + b.w / 2} y={b.y + b.h / 2 + 5 - (rows.length - 1) * 9}>{rows.map((r, k) => <tspan key={k} x={b.x + b.w / 2} dy={k ? 18 : 0}>{r}</tspan>)}</text>
          </g>
        );
      }))}
    </svg>
  );
}
export default function Architecture({ columns: flow }) {
  return (
    <figure className="arch-fig">
      <p className="visually-hidden">{flow.map((c) => c.join(" and ")).join(", then ")}.</p>
      <Svg flow={flow} /><Svg flow={flow} vertical />
      <figcaption>Simplified illustration of how the parts connect.</figcaption>
    </figure>
  );
}
