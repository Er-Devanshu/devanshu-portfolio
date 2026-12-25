import { useId } from "react";

// Drawings for the Contact page. Each one is drawn at a moment t: 0 is the start of its story, 1 the finished picture.
const clamp = (v) => Math.min(1, Math.max(0, v));
const part = (t, from, to) => { const p = clamp((t - from) / (to - from)); return 1 - (1 - p) ** 3; };
const n = (v) => Number(v.toFixed(1));
const line = (t, from, to) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: Number((1 - part(t, from, to)).toFixed(3)) });

// Separate systems flow into one platform.
function Platform({ t }) {
  const ys = [40, 130, 220, 310];
  return (
    <>
      {ys.map((y, i) => (
        <g key={y}>
          <path className="ha-line" d={`M112 ${y}C210 ${y} 200 175 300 175`} {...line(t, 0.1 + i * 0.1, 0.55 + i * 0.1)} />
          <rect className="ha-box" x="24" y={y - 26} width="88" height="52" rx="12" />
          <path className="ha-thin" d={`M42 ${y - 6}h${[52, 34, 46, 28][i]}M42 ${y + 8}h${[30, 48, 26, 40][i]}`} />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${n((1 - part(t, 0.45 + i * 0.14, 0.75 + i * 0.12)) * -70)})`} opacity={n(part(t, 0.45 + i * 0.14, 0.7 + i * 0.12))}>
          <path className={i === 2 ? "ha-fill" : "ha-box"} d={`M378 ${232 - i * 58}l88 -40l-88 -40l-88 40z`} />
        </g>
      ))}
    </>
  );
}

// A dashboard fills itself in.
function Dashboard({ t }) {
  const bars = [70, 112, 88, 146, 124, 178];
  return (
    <>
      <rect className="ha-box" x="20" y="16" width="440" height="318" rx="20" />
      <path className="ha-thin" d="M20 62H460" />
      {[44, 62, 80].map((x) => <circle key={x} className="ha-dot" cx={x} cy="39" r="5" />)}
      {bars.map((h, i) => {
        const v = n(h * part(t, i * 0.09, 0.45 + i * 0.09));
        return <rect key={i} className={i === 5 ? "ha-fill" : "ha-soft"} x={48 + i * 38} y={306 - v} width="26" height={v} rx="6" />;
      })}
      <circle className="ha-ring" cx="372" cy="150" r="48" />
      <circle className="ha-arc" cx="372" cy="150" r="48" pathLength="1" strokeDasharray={`${(0.68 * part(t, 0.2, 0.9)).toFixed(3)} 1`} transform="rotate(-90 372 150)" />
      <path className="ha-line" d="M304 290L336 264L366 276L398 244L436 252" {...line(t, 0.4, 1)} />
    </>
  );
}

// The past is a line, the future a range around a dashed line; one odd day is caught.
function Forecast({ t }) {
  const id = useId().replace(/\W/g, "");
  const f = part(t, 0.5, 1);
  return (
    <>
      <path className="ha-thin" d="M24 320H456M24 40V320" />
      <path className="ha-line" d="M24 250L58 214L92 236L126 176L160 200L194 88L228 178L262 150" {...line(t, 0, 0.55)} />
      <clipPath id={id}><rect x="262" y="0" width={n(200 * f)} height="360" /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path className="ha-soft" d="M262 150C320 100 380 80 456 34V178C390 180 330 170 262 150Z" />
        <path className="ha-dash" d="M262 150C330 134 390 124 456 104" />
      </g>
      <path className="ha-thin" d="M262 40V320" strokeDasharray="3 7" />
      <circle className="ha-fill" cx="194" cy="88" r={n(9 * part(t, 0.4, 0.55))} />
      <circle className="ha-arc ha-arc--thin" cx="194" cy="88" r={n(12 + 14 * part(t, 0.45, 0.7))} opacity={n(part(t, 0.45, 0.6))} />
    </>
  );
}

// A question in plain words, and an answer with a chart.
function Chat({ t }) {
  const a = part(t, 0, 0.3);
  const b = part(t, 0.4, 0.65);
  return (
    <>
      <g transform={`translate(0 ${n((1 - a) * 40)})`} opacity={n(a)}>
        <path className="ha-fill" d="M170 22H440a20 20 0 0 1 20 20V86a20 20 0 0 1 -20 20H190a20 20 0 0 1 -20 -20Z" transform="translate(630 0) scale(-1 1)" />
        <text className="ha-text" x="194" y="72">Why did sales dip in May?</text>
      </g>
      <g transform={`translate(0 ${n((1 - b) * 40)})`} opacity={n(b)}>
        <path className="ha-box" d="M20 136H330a20 20 0 0 1 20 20V314a20 20 0 0 1 -20 20H40a20 20 0 0 1 -20 -20Z" />
        <path className="ha-line" d="M46 166H300M46 188H216" {...line(t, 0.55, 0.85)} />
        {[64, 78, 70, 32, 60, 84].map((h, i) => {
          const v = n(h * part(t, 0.6 + i * 0.04, 0.8 + i * 0.04));
          return <rect key={i} className={i === 3 ? "ha-fill" : "ha-soft"} x={46 + i * 46} y={310 - v} width="32" height={v} rx="6" />;
        })}
      </g>
    </>
  );
}

// A voice, and the room listening to it.
const WAVE = [26, 54, 88, 62, 120, 158, 96, 138, 74, 112, 60, 84, 40, 22];
function Talk({ t }) {
  return (
    <>
      {WAVE.map((h, i) => {
        const p = part(t, i * 0.035, 0.35 + i * 0.035);
        const v = n(8 + (h - 8) * p * (1 + 0.35 * Math.sin(t * 16 + i) * (1 - t)));
        return <rect key={i} className={i === 5 ? "ha-fill" : "ha-soft"} x={36 + i * 30} y={n(110 - v / 2)} width="16" height={v} rx="8" />;
      })}
      {[0, 1].map((row) => Array.from({ length: 8 - row }, (_, i) => {
        const p = part(t, 0.4 + (i + row * 3) * 0.035, 0.65 + (i + row * 3) * 0.035);
        const x = 44 + row * 28 + i * 56;
        return (
          <g key={`${row}-${i}`} opacity={n(p)} transform={`translate(0 ${n((1 - p) * 30)})`}>
            <circle className={row === 0 && i === 4 ? "ha-fill" : "ha-box"} cx={x} cy={236 + row * 62} r="14" />
            <path className="ha-line ha-line--soft" d={`M${x - 20} ${278 + row * 62}a20 20 0 0 1 40 0`} />
          </g>
        );
      }))}
    </>
  );
}

const ARTS = [Platform, Dashboard, Forecast, Chat, Talk];
export default function HelpArt({ index, t }) {
  const Art = ARTS[index % ARTS.length];
  return <svg className="help-art" viewBox="0 0 480 360" aria-hidden="true" focusable="false"><Art t={t} /></svg>;
}
