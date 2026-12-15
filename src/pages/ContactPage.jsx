import { site, portraitSrcSet, PORTRAIT_SIZES } from "../lib/content";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import SmartLink from "../components/ui/SmartLink";
import EmailLink from "../components/ui/EmailLink";
import CvButton from "../components/ui/CvButton";
import SignalField from "../components/ui/SignalField";
import ContactHelp from "../components/contact/ContactHelp";
import usePageTitle from "../hooks/usePageTitle";
import "./ContactPage.css";

// What I work across, shown as a quick capability strip under the intro.
const CAPABILITIES = [
  { icon: "layers", label: "Data Strategy" },
  { icon: "chart", label: "Analytics & BI" },
  { icon: "workflow", label: "AI & ML" },
  { icon: "rocket", label: "GenAI" },
];

export default function ContactPage() {
  usePageTitle(site.contact.title);
  const linkedin = site.socials.find((s) => s.icon === "linkedin");
  const others = site.socials.filter((s) => s !== linkedin);

  return (
    <>
      <section className="contact-page" aria-labelledby="contact-title">
        <SignalField />
        <div className="container contact-grid">
          <div className="contact-copy">
            <p className="contact-status"><span className="contact-status-dot" aria-hidden="true" />Available for new work</p>
            <h1 id="contact-title">
              {site.contact.title.split(" ").slice(0, -1).join(" ")}{" "}
              <em>{site.contact.title.split(" ").slice(-1)}</em>
            </h1>
            <p className="contact-lead">{site.contact.text}</p>
            {site.contact.note && <p className="contact-note">{site.contact.note}</p>}
            <ul className="contact-caps" aria-label="What I work across">
              {CAPABILITIES.map((c) => (
                <li key={c.label}><Icon name={c.icon} size={18} aria-hidden="true" /><span>{c.label}</span></li>
              ))}
            </ul>
            <div className="btn-row">
              {linkedin && <Button to={linkedin.url} iconLeft="linkedin">Message on {linkedin.label}</Button>}
              <EmailLink className="btn btn-secondary"><Icon name="mail" size={18} /><span>Email me</span></EmailLink>
              <CvButton />
            </div>
            {others.length > 0 && (
              <ul className="contact-socials" aria-label="Other profiles">
                {others.map((s) => (
                  <li key={s.label}>
                    <SmartLink to={s.url} className={`contact-social contact-social--${s.icon}`}>
                      <Icon name={s.icon} size={18} />
                      <span>{s.label}</span>
                    </SmartLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {site.contactPhoto && (
            <figure className="contact-media portrait-card">
              <span className="contact-arch" aria-hidden="true" />
              <span className="contact-dots" aria-hidden="true" />
              <img src={site.contactPhoto} srcSet={portraitSrcSet(site.contactPhoto, site.contactPhotoSmall)} sizes={PORTRAIT_SIZES} alt={site.contactPhotoAlt || site.name} width="1199" height="1312" fetchPriority="high" />
            </figure>
          )}
        </div>
      </section>
      <ContactHelp help={site.contact.help} steps={site.contact.steps} />
    </>
  );
}
