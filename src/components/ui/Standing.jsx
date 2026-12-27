import { portraitSrcSet, PORTRAIT_SIZES } from "../../lib/content";
import "./Standing.css";

// A cut-out portrait that stands on the bottom edge of its band (About). The photo needs a transparent background.
export default function Standing({ src, small, alt }) {
  return (
    <figure className="standing">
      <img src={src} srcSet={portraitSrcSet(src, small)} sizes={PORTRAIT_SIZES} alt={alt} width="1199" height="1312" fetchPriority="high" />
    </figure>
  );
}
