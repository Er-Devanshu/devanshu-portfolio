import Icon from "../ui/Icon";
import SectionTitle from "../ui/SectionTitle";
import "./HelpCards.css";

// Contact: what I can help with, as big cards with one very large icon cut off by the corner.
// The cards are not links. Text: site.json → contact.help.
export default function HelpCards({ help }) {
  return (
    <section className="help section-ivory" aria-labelledby="help-title">
      <div className="container">
        <SectionTitle id="help-title" heading={help.heading} />
        <ul className="help-cards">
          {help.items.map((item) => (
            <li key={item.title} className="help-card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Icon name={item.icon} size={290} strokeWidth={1.25} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
