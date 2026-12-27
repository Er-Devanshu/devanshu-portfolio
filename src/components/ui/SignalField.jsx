import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import "./SignalField.css";

// The moving landscape behind the hero: a field of data points that flies in from scatter, settles into a rolling
// surface and rises under the pointer. The left side is noisy and the right side is smooth: noise becoming signal.
const COLS = 72;
const ROWS = 26;
const OPENING = 2400; // ms
const ease = (t) => 1 - Math.pow(1 - t, 4);
const clamp = (n) => Math.min(1, Math.max(0, n));

function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const rand = seeded(42);
const POINTS = Array.from({ length: ROWS * COLS }, (_, i) => ({
  u: ((i % COLS) / (COLS - 1)) * 2 - 1,       // -1 left … 1 right
  d: Math.floor(i / COLS) / (ROWS - 1),       // 0 far … 1 near
  sx: rand() * 1.4 - 0.2, sy: rand() * 1.3 - 0.4, delay: rand() * 0.4, rough: rand() * Math.PI * 2,
}));

export default function SignalField() {
  const ref = useRef(null);
  const control = useRef(() => {});
  const [paused, setPaused] = useState(false);

  useEffect(() => { control.current(paused); }, [paused]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches || !("IntersectionObserver" in window) || !("ResizeObserver" in window);
    let stopped = false, visible = true, raf = 0, last = 0;
    let clock = still ? OPENING : 0; // ms of motion shown so far; it stands still while paused or off screen
    let w = 0, h = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };

    function draw() {
      const t = clock / 1000;
      ctx.clearRect(0, 0, w, h);
      const reach = Math.max(130, w * 0.13);
      for (const p of POINTS) {
        const near = 0.5 + p.d;
        const noise = (1 - p.u) / 2; // 1 left … 0 right
        const wave = Math.sin(p.u * 3.4 + t * 0.7 + p.d * 2.4) * 0.6 + Math.sin(p.u * 7 - t * 0.5 + p.d * 5) * 0.28
          + Math.sin(t * 1.6 + p.rough) * 0.32 * noise;
        let x = w * (0.5 + p.u * 0.62 * near + pointer.x * 0.02 * near);
        let y = h * (0.36 + 0.6 * Math.pow(p.d, 1.5)) - wave * h * 0.095 * near;
        let lift = 0;
        if (pointer.on > 0.01) {
          const dx = x - pointer.px, dy = (y - pointer.py) * 1.6;
          lift = pointer.on * Math.exp(-(dx * dx + dy * dy) / (reach * reach));
          y -= lift * h * 0.12 * near;
        }
        const k = ease(clamp((clock / OPENING - p.delay) / (1 - p.delay)));
        if (k < 1) { x = p.sx * w + (x - p.sx * w) * k; y = p.sy * h + (y - p.sy * h) * k; }
        const heat = clamp(wave * 0.75 + 0.25 + lift);
        const size = (1.5 + p.d * 2.3) * (1 + lift * 0.9);
        ctx.globalAlpha = clamp((0.34 + p.d * 0.4 + heat * 0.45) * (0.35 + 0.65 * k));
        ctx.fillStyle = heat > 0.62 ? "#ff9d4f" : heat > 0.34 ? "#d99a68" : "#8f8b82";
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    }

    const tick = (now) => {
      raf = 0;
      if (still || stopped || !visible || document.hidden) { last = 0; return; }
      clock += last ? Math.min(now - last, 100) : 0;
      last = now;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.px += (pointer.ox - pointer.px) * 0.14;
      pointer.py += (pointer.oy - pointer.py) * 0.14;
      pointer.on += (pointer.want - pointer.on) * 0.08;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    control.current = (stop) => { stopped = stop; run(); };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box.width; h = box.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    Object.assign(pointer, { px: 0, py: 0, ox: 0, oy: 0 });
    resize();
    if (!("IntersectionObserver" in window) || !("ResizeObserver" in window)) return undefined;

    const hero = canvas.parentElement;
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.ox = e.clientX - box.left; pointer.oy = e.clientY - box.top;
      if (pointer.on < 0.02) { pointer.px = pointer.ox; pointer.py = pointer.oy; }
      pointer.tx = pointer.ox / box.width - 0.5; pointer.want = 1;
    };
    const onLeave = () => { pointer.want = 0; pointer.tx = 0; };
    const onMotion = () => { still = motion.matches; if (still) { clock = Math.max(clock, OPENING); draw(); } else run(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    const ro = new ResizeObserver(resize);
    io.observe(canvas);
    ro.observe(canvas);
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", run);
    motion.addEventListener("change", onMotion);
    run();
    return () => {
      control.current = () => {};
      still = true;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", run);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  const Mark = paused ? Play : Pause;
  return (
    <>
      <canvas ref={ref} className="signal-field" aria-hidden="true" />
      <button type="button" className="signal-toggle" onClick={() => setPaused(!paused)} aria-label={paused ? "Play background animation" : "Pause background animation"}>
        <Mark size={16} aria-hidden="true" />
      </button>
    </>
  );
}
