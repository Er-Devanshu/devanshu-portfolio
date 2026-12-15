import { useLocation } from "react-router-dom";
import { navigation, site } from "../../lib/content";
import Button from "../ui/Button";
import CvButton from "../ui/CvButton";
import SectionTitle from "../ui/SectionTitle";
import "./NextStep.css";

// The contact CTA lives only on the home page. Contact has its own "Let's talk" hero, and the other
// pages no longer repeat it. Keeping one entry point per end of the site reads less like filler.
export default function NextStep() {
  const { pathname } = useLocation();
  if (pathname.replace(/\/$/, "") !== "") return null;
  return (
    <section className="next-step" aria-labelledby="next-step-title">
      <div className="container next-step-inner">
        <div>
          <SectionTitle id="next-step-title" heading={site.contact.title} />
          <p>{site.contact.text}</p>
        </div>
        <div className="btn-row">
          <Button to={navigation.cta.path} icon="arrow">Work with me</Button>
          <CvButton />
        </div>
      </div>
    </section>
  );
}
