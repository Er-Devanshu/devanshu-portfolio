import { site, portraitSrcSet } from "../lib/content";
import Icon from "../components/ui/Icon";
import SmartLink from "../components/ui/SmartLink";
import EmailLink from "../components/ui/EmailLink";
import CvButton from "../components/ui/CvButton";
import Letters from "../components/ui/Letters";
import HelpCards from "../components/contact/HelpCards";
import useDepth from "../hooks/useDepth";
import usePageTitle from "../hooks/usePageTitle";
import "./ContactPage.css";

export default function ContactPage() {
  usePageTitle(site.contact.title);
  const hero = useDepth();
  const linkedin = site.socials.find((s) => s.icon === "linkedin");
  const others = site.socials.filter((s) => s !== linkedin);

  return (
    <>
      {/* Layers from back to front: flat sand ground, giant title, portrait, text and buttons. */}
      <section ref={hero} className="contact-hero" aria-labelledby="contact-title">
        <div className="container contact-stage">
          <h1 id="contact-title" aria-label={site.contact.title}><Letters text={site.contact.title} /></h1>
          {site.contactPhoto && (
            <figure className="contact-figure">
              <img src={site.contactPhoto} srcSet={portraitSrcSet(site.contactPhoto, site.contactPhotoSmall)} sizes="(max-width: 859px) 90vw, 760px"
                alt={site.contactPhotoAlt || site.name} width="1199" height="1312" fetchPriority="high" />
            </figure>
          )}
          <div className="contact-copy">
            <p className="contact-lead">{site.contact.text}</p>
            {site.contact.note && <p className="contact-note">{site.contact.note}</p>}
          </div>
          <div className="contact-actions">
            <div className="contact-ways">
              <EmailLink className="contact-way contact-way--email"><Icon name="mail" size={24} /><span>Email me</span></EmailLink>
              {linkedin && <SmartLink to={linkedin.url} className="contact-way contact-way--linkedin"><Icon name="linkedin" size={24} /><span><span className="visually-hidden">Message me on </span>{linkedin.label}</span></SmartLink>}
            </div>
            <ul className="contact-socials" aria-label="Other profiles">
              {others.map((s) => (
                <li key={s.label}><SmartLink to={s.url} className={`contact-social contact-social--${s.icon}`}><Icon name={s.icon} size={18} /><span>{s.label}</span></SmartLink></li>
              ))}
            </ul>
            <CvButton className="contact-way contact-way--cv" />
          </div>
        </div>
      </section>
      <HelpCards help={site.contact.help} />
    </>
  );
}
