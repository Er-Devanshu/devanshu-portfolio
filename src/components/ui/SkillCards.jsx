import { fill } from "../../lib/content";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";
import "./SkillCards.css";

// Professional skills (About): coloured panels. One with a figure is wide and shows it very large.
export default function SkillCards({ data }) {
  return (
    <section className="skill-cards surface-ivory section-ivory" aria-labelledby="soft-title">
      <div className="container">
      <div className="skill-cards-head">
        <SectionTitle id="soft-title" heading={data.heading || data.title} />
        {data.intro && <p>{fill(data.intro)}</p>}
      </div>
      <ul>
        {data.items.map((s) => (
          <li key={s.name} data-wide={s.figure ? "" : undefined}>
            <span className="skill-bg" aria-hidden="true"><Icon name={s.icon} size={200} /></span>
            <div>
              <h3>{s.name}</h3>
              <p>{fill(s.use)}</p>
            </div>
            {s.proof && <p className="skill-proof">{s.figure && <strong>{s.figure} </strong>}<span>{fill(s.proof)}</span></p>}
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
