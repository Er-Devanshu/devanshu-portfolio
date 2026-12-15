// Illustrations for the client case studies on Projects. Each scene draws one moment between "before" (t = 0) and
// "after" (t = 1), so the slider under it can be dragged through the change. The shapes are drawn from fixed
// numbers: they illustrate the story and are not client data. Pick one per case study in projects.json ("scene").
// Used on Projects (with a slider) and on Home (WorkCards, "after" only). Their colours (.sc-*) are in CaseStudies.css.
import "./CaseStudies.css";

const W = 640;
const H = 300;
const r1 = (n) => Math.round(n * 10) / 10;
const mix = (a, b, t) => a + (b - a) * t;
// Progress of one item in a staggered move: item 0 starts first, the last one finishes at t = 1.
const stagger = (t, i, n, spread = 0.45) => {
  const p = Math.min(1, Math.max(0, (t - (i / n) * spread) / (1 - spread)));
  return p * p * (3 - 2 * p);
};
// Repeatable "random" numbers, so the server and the browser draw the same picture.
const noise = (count, seed) => {
  let s = seed;
  return Array.from({ length: count }, () => { s = (s * 16807) % 2147483647; return s / 2147483647; });
};
const line = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");

/* ---------- Latency: spikes over the limit settle under it ---------- */
const LAT = noise(81, 4211);
const SPIKES = { 13: 168, 29: 132, 44: 186, 58: 150, 70: 172 };
const LIMIT = 138;
function Latency({ t }) {
  const pts = LAT.map((n, i) => {
    const spike = SPIKES[i] ?? (SPIKES[i - 1] || SPIKES[i + 1] || 0) * 0.42;
    const p = stagger(t, i, LAT.length, 0.6);
    return [i * 8, mix(236 - n * 34 - spike, 226 - n * 14 - spike * 0.16, p)];
  });
  return (
    <>
      <defs>
        <linearGradient id="sc-fade" x1="0" y1="0" x2="0" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ef9148" stopOpacity="0.3" /><stop offset="1" stopColor="#ef9148" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="sc-area" d={`${line(pts)}L${W} ${H}L0 ${H}Z`} />
      <path className="sc-limit" d={`M0 ${LIMIT}H${W}`} />
      <path className="sc-line" d={line(pts)} />
      {Object.keys(SPIKES).map((k) => {
        const [x, y] = pts[k];
        const over = y < LIMIT;
        return (
          <g key={k}>
            <circle className={over ? "sc-bad" : "sc-good"} cx={r1(x)} cy={r1(y)} r={over ? 7 : 5} />
            <circle className={over ? "sc-ring sc-ring-bad" : "sc-ring"} cx={r1(x)} cy={r1(y)} r={over ? 15 : 11} />
          </g>
        );
      })}
    </>
  );
}

/* ---------- Merge: two separate clouds become one grid ---------- */
const MERGE_N = 84;
const MERGE = noise(MERGE_N * 2, 977).reduce((all, n, i, src) => {
  if (i % 2) return all;
  const k = i / 2;
  const left = k % 2 === 0;
  const a = n * Math.PI * 2;
  const d = Math.sqrt(src[i + 1]) * 92;
  const col = k % 14, row = Math.floor(k / 14);
  all.push({ left, from: [(left ? 138 : 502) + Math.cos(a) * d, 150 + Math.sin(a) * d], to: [320 + (col - 6.5) * 25, 150 + (row - 2.5) * 25] });
  return all;
}, []);
function Merge({ t }) {
  const dots = MERGE.map((m, i) => {
    const p = stagger(t, (i * 37) % MERGE_N, MERGE_N);
    return { left: m.left, x: mix(m.from[0], m.to[0], p), y: mix(m.from[1], m.to[1], p) };
  });
  return (
    <>
      <g style={{ opacity: r1(Math.max(0, 1 - t * 2.2)) }}>
        {[0, 8, 18, 30, 44, 56, 70].map((i) => {
          const a = dots[i], b = dots[(i * 5 + 13) % MERGE_N | 1];
          return <path key={i} className="sc-thread" d={`M${r1(a.x)} ${r1(a.y)}L${r1(b.x)} ${r1(b.y)}`} />;
        })}
      </g>
      <rect className="sc-frame" x="130" y="62" width="380" height="176" rx="18" style={{ opacity: r1(Math.max(0, t * 3 - 2)) }} />
      {dots.map((d, i) => <circle key={i} className={d.left ? "sc-dot" : "sc-dot sc-dot-b"} cx={r1(d.x)} cy={r1(d.y)} r="6.5" />)}
    </>
  );
}

/* ---------- Secure: loose sheets line up into a report with locked cells ---------- */
const COLS = 8, ROWS = 5;
const SHEET = noise(COLS * ROWS * 3, 3089);
const LOCKED = new Set([5, 13, 21, 29, 37, 26, 27, 28, 30, 31]); // one column and part of one row
function Secure({ t }) {
  const n = COLS * ROWS;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const col = i % COLS, row = Math.floor(i / COLS);
        const p = stagger(t, col + row, COLS + ROWS);
        const x = mix(60 + SHEET[i * 3] * 520, 320 + (col - 3.5) * 66, p);
        const y = mix(50 + SHEET[i * 3 + 1] * 200, 150 + (row - 2) * 44, p);
        const turn = mix((SHEET[i * 3 + 2] - 0.5) * 90, 0, p);
        const locked = LOCKED.has(i);
        const shut = locked ? Math.max(0, p * 4 - 3) : 0;
        return (
          <g key={i} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(turn)})`}>
            <rect className={row === 0 ? "sc-cell sc-cell-head" : "sc-cell"} x="-28" y="-16" width="56" height="32" rx="6" style={{ opacity: r1(1 - shut) }} />
            {locked && (
              <g style={{ opacity: r1(shut) }}>
                <rect className="sc-lock" x="-28" y="-16" width="56" height="32" rx="6" />
                <path className="sc-lock-icon" d="M-5 -1v-3.5a5 5 0 0 1 10 0V-1" />
                <rect className="sc-lock-body" x="-7" y="-1" width="14" height="10" rx="2" />
              </g>
            )}
          </g>
        );
      })}
    </>
  );
}

/* ---------- Forecast: the forecast line moves towards what really happened ---------- */
const DEMAND = [176, 160, 128, 96, 84, 108, 152, 196, 214, 190, 140, 92, 70, 82, 124, 176, 206, 198, 158, 112, 88];
const GUESS = DEMAND.map((_, i) => 166 - i * 1.6);
function Forecast({ t }) {
  const x = (i) => 20 + i * 30;
  const fc = DEMAND.map((d, i) => mix(GUESS[i], mix(GUESS[i], d, 0.84), stagger(t, i, DEMAND.length)));
  return (
    <>
      {DEMAND.map((d, i) => <path key={i} className="sc-miss" d={`M${x(i)} ${d}V${r1(fc[i])}`} />)}
      <path className="sc-actual" d={line(DEMAND.map((d, i) => [x(i), d]))} />
      <path className="sc-line" d={line(fc.map((y, i) => [x(i), y]))} />
      {fc.map((y, i) => <circle key={i} className="sc-good" cx={x(i)} cy={r1(y)} r="4" />)}
    </>
  );
}

/* ---------- Fraud: bad transactions slip through, then are stopped at the check ---------- */
const FLOW = noise(110 * 2, 6151);
const GATE = 392;
function Fraud({ t }) {
  return (
    <>
      <path className="sc-gate" d={`M${GATE} 34V266`} style={{ opacity: r1(0.25 + t * 0.75) }} />
      {Array.from({ length: 110 }, (_, i) => {
        const x = 20 + FLOW[i * 2] * 600, y = 40 + FLOW[i * 2 + 1] * 220;
        if (i % 12 !== 5) return <circle key={i} className="sc-ok" cx={r1(x)} cy={r1(y)} r="4.5" />;
        const caught = Math.floor(i / 12);
        const p = stagger(t, caught, 9);
        const stopY = 54 + caught * 24;
        const bx = mix(GATE + 40 + FLOW[i * 2] * 180, GATE - 18, p), by = mix(y, stopY, p);
        return (
          <g key={i}>
            <circle className="sc-bad" cx={r1(bx)} cy={r1(by)} r="6.5" />
            <circle className="sc-ring" cx={r1(bx)} cy={r1(by)} r="11" style={{ opacity: r1(p) }} />
          </g>
        );
      })}
    </>
  );
}

const SCENES = { latency: Latency, merge: Merge, secure: Secure, forecast: Forecast, fraud: Fraud };

export default function CaseScene({ name, t }) {
  const Scene = SCENES[name];
  if (!Scene) return null;
  return (
    <svg className="sc" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      <Scene t={t} />
    </svg>
  );
}
