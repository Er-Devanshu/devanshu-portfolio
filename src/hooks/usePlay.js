import { useEffect, useRef, useState } from "react";

// Plays a drawing from 0 to 1 every time `on` becomes true. The setter moves it by hand (mouse over the drawing).
// Without JavaScript or with reduced motion it stays finished (1).
export default function usePlay(on, duration = 1700) {
  const [t, setT] = useState(1);
  const raf = useRef(0);
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let t0;
    const tick = (now) => {
      t0 ??= now;
      const p = Math.min(1, (now - t0) / duration);
      setT(p);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf.current); setT(1); };
  }, [on, duration]);
  return [t, (value) => { cancelAnimationFrame(raf.current); setT(value); }];
}
