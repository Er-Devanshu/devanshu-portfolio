import { about, site, fill } from "../lib/content";
import Skills from "../components/ui/SkillsSunburst";
import SectionTitle from "../components/ui/SectionTitle";
import SkillCards from "../components/ui/SkillCards";
import Journey from "../components/ui/Journey";
import Letters from "../components/ui/Letters";
import Standing from "../components/ui/Standing";
import usePageTitle from "../hooks/usePageTitle";
import "./AboutPage.css";

export default function AboutPage() {
  usePageTitle("About");
  const [first, ...rest] = about.bio;

  return (
    <>
      <section className="stand-hero ab-hero surface-ivory section-ivory" aria-labelledby="about-title">
        <div className="container">
          <h1 id="about-title" aria-label={about.title}><Letters text={about.title} /></h1>
          <div className="stand-copy"><p className="ab-intro">{fill(about.intro)}</p></div>
          {site.aboutPhoto && <Standing src={site.aboutPhoto} small={site.aboutPhotoSmall} alt={site.aboutPhotoAlt || site.name} />}
        </div>
      </section>

      <section className="ab-story container" aria-labelledby="story-title">
        <SectionTitle id="story-title" heading="The short *version*" />
        <p className="ab-first">{fill(first)}</p>
        <div className="ab-column">{rest.map((p) => <p key={p}>{fill(p).replace(/DP-/g, "DP\u2011")}</p>)}</div>
      </section>

      {about.journey?.items?.length > 0 && <Journey data={about.journey} />}

      {about.skills?.groups?.length > 0 && (
        <section className="ab-skills container" aria-labelledby="skills-title">
          <SectionTitle id="skills-title" heading="Tools I *work with*" />
          <Skills skills={about.skills} />
        </section>
      )}

      {about.softSkills?.items?.length > 0 && <SkillCards data={about.softSkills} />}
    </>
  );
}
