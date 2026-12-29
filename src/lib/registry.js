// Names the site knows, in plain JavaScript so that the app, the build scripts and the content check
// (scripts/validate-content.mjs) all read the same lists. No JSX and no imports here: Node loads this file as it is.
//
// Adding a page:      add it to PAGES (and its file to src/pages/), then add a title and description to
//                     site.json → seo.pages. App.jsx, prerender.mjs and the content check pick it up from here.
// Adding a picture:   draw it in its component, then add its name to the matching list below.

// Every page of the site, in menu order. `file` is the component in src/pages/ (Home is in the main bundle).
export const PAGES = [
  { path: "/", file: "HomePage" },
  { path: "/about", file: "AboutPage" },
  { path: "/experience", file: "ExperiencePage" },
  { path: "/projects", file: "ProjectsPage" },
  { path: "/beyond", file: "BeyondPage" },
  { path: "/credentials", file: "CredentialsPage" },
  { path: "/contact", file: "ContactPage" },
  { path: "/privacy", file: "PrivacyPage" },
];
export const NOT_FOUND_FILE = "NotFoundPage";
export const PAGE_PATHS = PAGES.map((p) => p.path);

// Icons that `icon` fields in the content may use: the keys of the map in src/components/ui/Icon.jsx, plus "dot".
export const ICON_NAMES = [
  "linkedin", "github", "medium", "tableau", "pen", "chart", "briefcase", "award", "workflow", "users", "mic",
  "handshake", "layers", "rocket", "gear", "graduation", "laptop", "presentation",
  "download", "mail", "copy", "check", "arrow", "external", "dot",
];

// projects.json caseStudies[].scene: the before/after scenes drawn in src/components/ui/CaseScenes.jsx (SCENES).
export const SCENE_NAMES = ["latency", "merge", "secure", "forecast", "fraud"];

// projects.json items[].cover: the drawn covers in src/components/ui/ProjectCovers.jsx (COVERS).
// A project without "cover" gets a generated pattern instead.
export const COVER_NAMES = [
  "latency", "datapilot", "chatbot-arena", "tickets", "tripadvisor", "fraud", "churn", "greykite", "online-store", "radial-chart",
];

// projects.json caseStudies[].art: Home card pictures. The cards now show the case study's scene instead, so the
// list is empty and the content check refuses "art". Put names back here only if WorkCards.jsx draws them again.
export const ART_NAMES = [];
