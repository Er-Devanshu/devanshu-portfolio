import { useEffect, useRef } from "react";

// Mouse depth: writes --dx and --dy (-1 to 1, from the middle) on the element. Layers inside move by their own amount in CSS.
// Off for touch and for people who prefer reduced motion.
export default function useDepth() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    const set = (x, y) => { el.style.setProperty("--dx", x.toFixed(3)); el.style.setProperty("--dy", y.toFixed(3)); };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => set(0, 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return ref;
}
