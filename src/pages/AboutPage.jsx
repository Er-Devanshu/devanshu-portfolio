import { about, site, fill, portraitSrcSet } from "../lib/content";
import Skills from "../components/ui/SkillsSunburst";
import SectionTitle, { Accented } from "../components/ui/SectionTitle";
import SkillCards from "../components/ui/SkillCards";
import Journey from "../components/ui/Journey";
import usePageTitle from "../hooks/usePageTitle";
import "./AboutPage.css";

export default function AboutPage() {
  usePageTitle("About");
  const [first, ...rest] = about.bio;

  return (
    <>
      <section className="ab-hero surface-ivory section-ivory" aria-labelledby="about-title">
        <div className="container ab-grid">
          {site.aboutPhoto && (
            <figure className="ab-photo">
              <img src={site.aboutPhoto} srcSet={portraitSrcSet(site.aboutPhoto, site.aboutPhotoSmall)} sizes="(max-width: 899px) 92vw, 560px" alt={site.aboutPhotoAlt || site.name} width="1199" height="1312" fetchPriority="high" />
            </figure>
          )}
          <div className="ab-bio">
            <h1 id="about-title"><Accented text={about.title} /></h1>
            <p className="ab-first">{fill(first)}</p>
            {rest.map((p) => <p key={p}>{fill(p).replace(/DP-/g, "DP\u2011")}</p>)}
          </div>
        </div>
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
