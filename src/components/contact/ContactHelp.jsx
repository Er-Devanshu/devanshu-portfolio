import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";
import "./ContactHelp.css";

// Contact: what I can be hired for (dark premium cards), then how a first conversation turns into work (ivory steps).
// Text comes from site.json → contact.help and contact.steps.
const STEP_ICONS = ["mail", "mic", "handshake"];

export default function ContactHelp({ help, steps }) {
  if (!help?.items?.length && !steps?.items?.length) return null;
  // Highlight the middle capability (the AI/ML one in the reference).
  const featured = help?.items?.length ? Math.min(2, help.items.length - 1) : -1;
  return (
    <>
      {help?.items?.length > 0 && (
        <section className="contact-help" aria-labelledby="help-title">
          <div className="container">
            <SectionTitle id="help-title" heading={help.heading || help.label} />
            <ul className="contact-help-list">
              {help.items.map((h, i) => (
                <li key={h.title} className={i === featured ? "is-featured" : ""}>
                  <span className="contact-help-bg" aria-hidden="true"><Icon name={h.icon} size={150} /></span>
                  <span className="contact-help-icon" aria-hidden="true"><Icon name={h.icon} size={24} /></span>
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {steps?.items?.length > 0 && (
        <section className="surface-ivory contact-steps-sec" aria-labelledby="steps-title">
          <div className="container">
            <SectionTitle id="steps-title" heading={steps.heading || steps.label} />
            <ol className="contact-steps">
              {steps.items.map((s, i) => (
                <li key={s.title}>
                  <span className="contact-step-badge" aria-hidden="true"><Icon name={STEP_ICONS[i] || "check"} size={22} /></span>
                  <p className="contact-step-no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</p>
                  <h3>{s.title}</h3>
                  <p className="contact-step-text">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}
