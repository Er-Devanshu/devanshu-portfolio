import { about, site, fill, portraitSrcSet, PORTRAIT_SIZES } from "../lib/content";
import Skills from "../components/ui/SkillsSunburst";
import SectionTitle from "../components/ui/SectionTitle";
import SkillCards from "../components/ui/SkillCards";
import Journey from "../components/ui/Journey";
import Signature from "../components/ui/Signature";
import usePageTitle from "../hooks/usePageTitle";
import "./AboutPage.css";

export default function AboutPage() {
  usePageTitle("About");

  return (
    <>
      <section className="ab-hero container" aria-labelledby="about-title">
        <div className="ab-hero-text">
          <h1 id="about-title">{about.title}</h1>
          <p className="ab-intro">{fill(about.intro)}</p>
        </div>
        {site.aboutPhoto && (
          <div className="ab-portrait">
          <figure className="ab-figure portrait-card">
            <img src={site.aboutPhoto} srcSet={portraitSrcSet(site.aboutPhoto, site.aboutPhotoSmall)} sizes={PORTRAIT_SIZES} alt={site.aboutPhotoAlt || site.name} width="1199" height="1312" fetchPriority="high" />
          </figure>
          <Signature name={site.name.replace(/^Er\.\s*/, "")} />
          </div>
        )}
      </section>

      <div className="ab-duo container">
        <section className="ab-story" aria-labelledby="story-title">
          <SectionTitle id="story-title" heading="The short *version*" />
          <div className="ab-column">
            {about.bio.map((p, i) => (
              <p key={i} className={i === 0 ? "ab-first" : undefined}>{fill(p)}</p>
            ))}
          </div>
        </section>

        {about.skills?.groups?.length > 0 && (
          <section className="ab-skills" aria-labelledby="skills-title">
            <SectionTitle id="skills-title" heading="Tools I *work with*" />
            <Skills skills={about.skills} />
          </section>
        )}
      </div>

      {about.softSkills?.items?.length > 0 && (
        <SkillCards data={about.softSkills} />
      )}

      {about.journey?.items?.length > 0 && <Journey data={about.journey} />}
    </>
  );
}
