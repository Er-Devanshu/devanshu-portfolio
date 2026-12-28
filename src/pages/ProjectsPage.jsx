import { useSearchParams } from "react-router-dom";
import { projects } from "../lib/content";
import { ProjectCover } from "../components/ui/ProjectCover";
import SectionTitle from "../components/ui/SectionTitle";
import CaseStudies from "../components/ui/CaseStudies";
import Icon from "../components/ui/Icon";
import useHydrated from "../hooks/useHydrated";
import Letters from "../components/ui/Letters";
import usePageTitle from "../hooks/usePageTitle";
import "./ProjectsPage.css";

const linkProps = (url) => (/^https?:/.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {});
const isExt = (url) => /^https?:/.test(url);

// Each category gets its own warm accent, so the grid reads as varied but stays on brand.
const TINT = { "AI & LLMs": "#ef9148", "Machine Learning": "#e3b155", NLP: "#e07f5c", Forecasting: "#cfa772", Dashboards: "#f2c18d" };
const tint = (cat) => TINT[cat] || "#ef9148";
const ctaFor = (url) => (/public\.tableau\.com/.test(url) ? "View live dashboard" : /github\.com/.test(url) ? "View code" : "View project");

// Soft light that follows the pointer across a card.
const spotlight = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

function Cover({ project }) {
  return project.image
    ? <img src={project.image} alt="" loading="lazy" width="640" height="360" />
    : <ProjectCover project={project} />;
}

export default function ProjectsPage() {
  usePageTitle(projects.title);
  const [params, setParams] = useSearchParams();
  // The prerendered HTML has no query string, so the first render of a direct visit must be "All" too.
  const requested = useHydrated() ? params.get("category") : null;
  // "hidden": true keeps a project in the file but off the site. Client work is told by the case studies above the
  // grid, so "Client work" items (kept for the CV) are not repeated here. Filters only show categories in use.
  const visible = projects.items.filter((p) => !p.hidden && p.category !== "Client work");
  const categories = projects.categories.filter((c) => visible.some((p) => p.category === c));
  const active = categories.includes(requested) ? requested : "All";
  const filtered = active === "All" ? visible : visible.filter((p) => p.category === active);

  // Practice runs on well-known public datasets ("practice": true) go last, in a quieter grid of their own.
  const main = filtered.filter((p) => !p.practice);
  const practice = filtered.filter((p) => p.practice);
  const renderCard = (p) => (
    <li key={p.title} className={`project-card${p.url ? "" : " is-static"}`}
      style={{ "--tint": tint(p.category) }} onPointerMove={spotlight}>
      <div className="project-card-cover" aria-hidden="true">
        <Cover project={p} />
      </div>
      <div className="project-card-body">
        <span className="project-card-cat">{p.category}</span>
        <h3 className="project-card-title">
          {p.url ? (
            <a href={p.url} className="project-card-link" {...linkProps(p.url)} aria-describedby={isExt(p.url) ? "pj-new-tab" : undefined}>
              {p.title}
            </a>
          ) : p.title}
        </h3>
        <p className="project-card-summary">{p.summary}</p>
        {p.shows && (
          <p className="project-card-shows"><span>What it shows</span>{p.shows}</p>
        )}
        <div className="project-card-foot">
          {p.tags?.length > 0 && (
            <ul className="project-card-tags" aria-label="Built with">
              {p.tags.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {p.url
            ? <span className="project-card-cta" aria-hidden="true">{ctaFor(p.url)} <Icon name="external" size={16} /></span>
            : <span className="project-card-client">Client project{p.client ? ` at ${p.client}` : ""}{p.period ? ` · ${p.period}` : ""}</span>}
        </div>
      </div>
    </li>
  );

  const select = (cat) => {
    const next = new URLSearchParams(params);
    if (cat === "All") next.delete("category"); else next.set("category", cat);
    setParams(next, { replace: true });
  };

  return (
    <>
      <div className="container projects-page">
        <header className="page-hero">
          <h1 aria-label={projects.title}><Letters text={projects.title} /></h1>
          <p className="lead">{projects.intro}</p>
        </header>

        {/* Client work first: it is the strongest proof. */}
        <section className="projects-cases" aria-labelledby="cases-title">
          <SectionTitle id="cases-title" heading={projects.featuredTitle} />
          <p>{projects.featuredIntro} {projects.casesNote}</p>
          <CaseStudies items={projects.caseStudies} />
        </section>

        <section className="projects-side" aria-labelledby="side-title">
          <SectionTitle id="side-title" heading={projects.sideTitle} />
          {projects.sideIntro && <p>{projects.sideIntro}</p>}
          <span id="pj-new-tab" className="visually-hidden">Opens in a new tab</span>

          <div className="filter-bar" role="group" aria-label="Filter side projects by category">
            {["All", ...categories].map((cat) => {
              const count = cat === "All" ? visible.length : visible.filter((p) => p.category === cat).length;
              return (
                <button key={cat} type="button" className="filter-pill" aria-pressed={active === cat} onClick={() => select(cat)}>
                  {cat}<span className="filter-pill-count" aria-hidden="true">{count}</span>
                </button>
              );
            })}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}{active !== "All" ? ` in ${active}` : ""}
          </p>

          {filtered.length > 0 ? (
            // The key restarts the entrance animation (CSS) whenever the filter changes.
            <>
              {main.length > 0 && <ul key={active} className="project-grid">{main.map(renderCard)}</ul>}
              {practice.length > 0 && (
                // Folded away to keep the page short; open when a filter shows nothing else.
                <details key={`${active}-practice`} className="projects-practice" open={main.length === 0 || undefined}>
                  <summary>Practice runs on well-known public datasets ({practice.length})</summary>
                  <ul className="project-grid is-practice">{practice.map(renderCard)}</ul>
                </details>
              )}
            </>
          ) : (
            <div className="projects-empty">
              <p>No projects in this category yet.</p>
              <button type="button" className="btn btn-secondary" onClick={() => select("All")}>Show all projects</button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
