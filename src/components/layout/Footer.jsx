import { Link } from "react-router-dom";
import { site, buildYear } from "../../lib/content";
import EmailLink from "../ui/EmailLink";
import Icon from "../ui/Icon";
import "./Footer.css";

const plainName = site.name.replace(/^Er\.\s*/, "");

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link to="/" className="footer-brand" aria-label={`${plainName}, home`}><img src={site.logo} alt="" width="43" height="22" /></Link>
        <p>© {buildYear} {plainName} · <Link to="/privacy" className="footer-privacy">Privacy</Link></p>
        <ul className="footer-social" aria-label="Social links">
          {site.socials.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className={`footer-soc footer-soc--${s.icon}`} aria-label={`${s.label} (opens in a new tab)`}>
                <Icon name={s.icon} size={18} />
              </a>
            </li>
          ))}
          <li>
            <EmailLink aria-label="Email"><Icon name="mail" size={18} /></EmailLink>
          </li>
        </ul>
      </div>
    </footer>
  );
}
