import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";
import "./PrivacyPage.css";

export default function PrivacyPage() {
  usePageTitle("Privacy");
  return (
    <section className="privacy container" aria-labelledby="privacy-title">
      <h1 id="privacy-title">Privacy</h1>
      <p>This site has no accounts, forms, advertising or analytics, and it sets no cookies.</p>
      <h2>Hosting</h2>
      <p>The site is hosted by Hostinger, which may keep standard server logs, such as your IP address, browser and the pages requested.</p>
      <h2>When you get in touch</h2>
      <p>If you email me or message me on LinkedIn, I use what you send to reply to you. To have it deleted, ask me through the <Link to="/contact">Contact page</Link>.</p>
      <h2>Links to other sites</h2>
      <p>Links to LinkedIn, GitHub, Medium, Tableau and community pages open sites with their own privacy policies.</p>
    </section>
  );
}
