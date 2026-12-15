import { useEffect, useRef } from "react";
import { fill } from "../../lib/content";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";
import "./Journey.css";

// The journey (About): a line with milestones, sideways on wide screens and downwards on phones.
// It is complete by default. If it starts below the screen, it waits and draws itself once when reached.
export default function Journey({ data }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!("IntersectionObserver" in window) || el.getBoundingClientRect().top < window.innerHeight) return undefined;
    el.dataset.wait = "";
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { delete el.dataset.wait; io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.wait; };
  }, []);

  return (
    <section className="journey" aria-labelledby="journey-title">
      <div className="container">
        <div className="journey-head">
          <SectionTitle id="journey-title" heading={data.heading || data.title} />
          {data.intro && <p>{fill(data.intro)}</p>}
        </div>
        <ol ref={ref} style={{ "--n": data.items.length }}>
          {data.items.map((m, i) => (
            <li key={m.title} style={{ "--i": i }}>
              <span className="journey-icon" aria-hidden="true"><Icon name={m.icon} size={30} /></span>
              <div>
                <h3>{m.title}</h3>
                <p>{fill(m.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
