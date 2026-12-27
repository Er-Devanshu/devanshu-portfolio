import { useEffect, useRef, useState } from "react";

// How far a case study's scene is between before (0) and after (1). It plays once when it scrolls into view; after that
// the returned setter decides. Without JavaScript, IntersectionObserver or motion, the scene simply shows "after".
export default function useScene(ref, { duration = 2000, threshold = 0.6 } = {}) {
  const [t, setT] = useState(1);
  const stop = useRef(() => {});

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { setT(0); return; }
      io.disconnect();
      let t0;
      const tick = (now) => {
        t0 ??= now + 350; // a moment to see the "before"
        const p = Math.min(1, Math.max(0, (now - t0) / duration));
        setT(p);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold });
    io.observe(el);
    stop.current = () => { io.disconnect(); cancelAnimationFrame(raf); };
    return () => stop.current();
  }, [ref, duration, threshold]);

  return [t, (value) => { stop.current(); setT(value); }];
}
