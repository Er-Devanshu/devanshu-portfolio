import { useEffect } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import usePageTitle from "../hooks/usePageTitle";
import { site } from "../lib/content";
import "./NotFoundPage.css";

const QUICK = [
  { to: "/about", label: "About" },
  { to: "/experience", label: "Experience" },
  { to: "/projects", label: "Projects" },
  { to: "/beyond", label: "Beyond Code" },
  { to: "/credentials", label: "Credentials" },
  { to: "/contact", label: "Contact" },
];

const plainName = site.name.replace(/^Er\.\s*/, "");

export default function NotFoundPage() {
  usePageTitle("Page not found", { noindex: true });
  // The shared hook adds the name with "Er."; this page uses the plain name like the others.
  useEffect(() => { document.title = `Page not found — ${plainName}`; }, []);
  return (
    <section className="nf container" aria-labelledby="nf-title">
      <div className="nf-copy">
        <h1 id="nf-title">Page not found</h1>
        <p className="nf-lead">The page you're looking for doesn't exist or has moved. Try one of these instead.</p>
        <Button to="/" icon="arrow">Back to home</Button>
        <ul className="nf-links">
          {QUICK.map((q) => (
            <li key={q.to}>
              <Link to={q.to} className="text-link">{q.label} <Icon name="arrow" size={16} /></Link>
            </li>
          ))}
        </ul>
      </div>
      {/* A line chart that drops to nothing: the missing page, drawn in the site's data style. */}
      <svg className="nf-art" viewBox="0 0 480 360" aria-hidden="true" focusable="false">
        <g className="nf-grid">
          {[60, 120, 180, 240, 300].map((y) => <line key={y} x1="20" x2="460" y1={y} y2={y} />)}
        </g>
        <text className="nf-num" x="240" y="230" textAnchor="middle">404</text>
        <polyline className="nf-line" points="20,250 80,214 130,232 180,170 228,190 270,128 300,150" />
        <polyline className="nf-gap" points="300,150 330,300 460,300" />
        <circle className="nf-dot" cx="300" cy="150" r="7" />
      </svg>
    </section>
  );
}
