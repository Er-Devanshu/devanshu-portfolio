import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { beyond } from "../../lib/content";
import "./Testimonials.css";

// Each quote stays up long enough to read it in full, and at least 12 seconds. The progress line under
// the active name runs for the same time; when it finishes, the next quote shows. Pausing the line pauses the timer.
const readingMs = (text) => Math.max(12000, text.split(/\s+/).length * 320);

// Reduced motion, read without a server/client mismatch: the prerendered HTML always assumes "no preference".
const MOTION = "(prefers-reduced-motion: reduce)";
const watchMotion = (cb) => {
  const m = window.matchMedia(MOTION);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const isStill = () => window.matchMedia(MOTION).matches;
const isStillOnServer = () => false;

const initials = (name) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);

// Splits the quote around its "highlight" phrase so the key line reads first.
function Quote({ text, highlight }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  );
}

export default function Testimonials({ title = "What people say" }) {
  const list = beyond.testimonials || [];
  const [active, setActive] = useState(0);
  const still = useSyncExternalStore(watchMotion, isStill, isStillOnServer);
  // stopped: the visitor pressed Pause or chose a quote.
  const [stopped, setStopped] = useState(false);
  // held: temporarily paused while someone points at the quote, moves through the names, or it is off screen.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef(null);
  const tabsRef = useRef(null);
  const id = useId();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!list.length) return null;
  const canRotate = !still && list.length > 1;
  const rotating = canRotate && !stopped;
  const held = focused || hovered || !visible;

  // Keep the active name in view on phones (horizontal list) without scrolling the page.
  const reveal = (i) => {
    const bar = tabsRef.current;
    const tab = document.getElementById(`${id}-tab-${i}`);
    if (bar && tab && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: tab.offsetLeft - bar.offsetLeft, behavior: still ? "auto" : "smooth" });
  };
  const advance = () => {
    const to = (active + 1) % list.length;
    setActive(to);
    reveal(to);
  };
  const choose = (i) => {
    setActive(i);
    setStopped(true);
  };

  const onKey = (e) => {
    const n = list.length;
    const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (next == null && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (active + next + n) % n;
    choose(to);
    document.getElementById(`${id}-tab-${to}`)?.focus();
  };

  return (
    <section
      ref={sectionRef}
      className="voices voices-dark"
      aria-labelledby={`${id}-title`}
    >
      <div className="container voices-inner">
        <h2 id={`${id}-title`} className="voices-title">{title}</h2>

        <div
          className="voices-quote"
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${active}`}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
        >
          <svg className="voices-mark" viewBox="0 0 64 48" aria-hidden="true">
            <path d="M0 48V28C0 12 8 2 26 0v9c-9 2-13 8-13 17h13v22H0Zm38 0V28C38 12 46 2 64 0v9c-9 2-13 8-13 17h13v22H38Z" fill="currentColor" />
          </svg>
          {/* Every quote sits in the same cell so the section keeps the height of the longest one
              and the page never jumps as quotes change. Only the active one is visible. */}
          <div className="voices-stack">
            {list.map((q, i) => (
              <div key={q.name} className={`voices-slide${i === active ? " is-active" : ""}`} aria-hidden={i !== active}>
                <blockquote className={q.quote.length > 450 ? "is-long" : q.quote.length > 300 ? "is-medium" : undefined}>
                  <p><Quote text={q.quote} highlight={q.highlight} /></p>
                </blockquote>
                <p className="voices-cite">
                  <span className="voices-cite-name">{q.name}</span>
                  {q.role && <span>{q.role}</span>}
                </p>
                {q.source && <p className="voices-source">{q.source}</p>}
              </div>
            ))}
          </div>
        </div>


        <p id={`${id}-hint`} className="visually-hidden">
          {rotating ? "Quotes change by themselves. Choosing a person stops this." : "Choose a person to read their quote."}
        </p>
        <div
          className="voices-people"
          ref={tabsRef}
          role="tablist"
          aria-label="Choose a testimonial"
          aria-describedby={`${id}-hint`}
          onKeyDown={onKey}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
        >
          {list.map((p, i) => (
            <button
              key={p.name}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              className="voices-person"
              onClick={() => choose(i)}
            >
              <span className="voices-avatar" aria-hidden="true">{initials(p.name)}</span>
              <span className="voices-who">
                <strong>{p.name}</strong>
                <span>{p.role}</span>
              </span>
              {rotating && i === active && (
                <span
                  key={active}
                  className="voices-progress"
                  aria-hidden="true"
                  style={{ animationDuration: `${readingMs(p.quote)}ms`, animationPlayState: held ? "paused" : "running" }}
                  onAnimationEnd={advance}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
