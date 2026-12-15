import { matchPath } from "react-router-dom";
import { PAGE_PATHS } from "./registry";

// Identifies what a prerendered page shows. The build writes it on <div id="root" data-stamp="…">, and the browser
// only reuses ("hydrates") that HTML when its own stamp is the same. They differ only when the HTML is for something
// else than this visit: a project filter in the address, or a page file served at another address (a 404).
// Then React draws the page afresh. Dates are not part of it: every date-based fact uses the build date
// (src/lib/content.js → buildDate), so the HTML and the code of one build always agree, however old the build is.
export function pageStamp(pathname, search = "") {
  const page = PAGE_PATHS.find((path) => matchPath(path, pathname)) ?? "404";
  // /projects/typo is a 404, but the menu marks "Projects" as current there and 404.html doesn't.
  const section = page === "404" ? PAGE_PATHS.find((path) => path !== "/" && matchPath({ path, end: false }, pathname)) : "";
  return [page, section, page === "/projects" ? new URLSearchParams(search).get("category") : ""].join("|");
}
