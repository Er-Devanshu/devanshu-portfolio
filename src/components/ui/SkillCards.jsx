import { fill } from "../../lib/content";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";
import "./SkillCards.css";

// The light on the card borders follows the mouse across the whole grid.
const follow = (e) => {
  for (const card of e.currentTarget.children) {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
};

// Professional skills (About): six cards with a hexagon icon.
export default function SkillCards({ data }) {
  return (
    <section className="skill-cards container" aria-labelledby="soft-title">
      <div className="skill-cards-head">
        <SectionTitle id="soft-title" heading={data.heading || data.title} />
        {data.intro && <p>{fill(data.intro)}</p>}
      </div>
      <ul onPointerMove={follow}>
        {data.items.map((s) => (
          <li key={s.name}>
            <span className="skill-bg" aria-hidden="true"><Icon name={s.icon} size={140} /></span>
            <span className="skill-hex" aria-hidden="true">
              <svg viewBox="0 0 64 72"><path d="M28 3.3a8 8 0 0 1 8 0l21 12.1a8 8 0 0 1 4 7v27.2a8 8 0 0 1-4 7L36 68.7a8 8 0 0 1-8 0L7 56.6a8 8 0 0 1-4-7V22.4a8 8 0 0 1 4-7z" /></svg>
              <Icon name={s.icon} size={30} />
            </span>
            <div>
              <h3>{s.name}</h3>
              <p>{fill(s.use)}</p>
              {s.proof && <p className="skill-proof"><span className="visually-hidden">Proof: </span>{fill(s.proof)}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
