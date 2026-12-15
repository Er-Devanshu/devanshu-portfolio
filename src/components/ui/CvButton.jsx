import { site } from "../../lib/content";
import Icon from "./Icon";
import { track } from "../../lib/track";

// Download link for the CV. Shows when site.json has a "cv" path. The PDF is generated from the content by
// scripts/build-cv.mjs: at build time for the live site, on request in `npm run dev` (see vite.config.js).
/* global __HAS_CV__ */
export default function CvButton({ variant = "secondary" }) {
  if (!site.cv || !__HAS_CV__) return null;
  const file = site.cv.split("/").pop();
  return (
    <a href={site.cv} download={file} className={`btn btn-${variant}`} data-track="cv_download" onClick={() => track("cv_download")}>
      <Icon name="download" size={18} />
      <span>Download CV</span>
      <span className="visually-hidden"> (PDF)</span>
    </a>
  );
}
