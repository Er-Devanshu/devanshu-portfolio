import {
  GraduationCap, Handshake, Laptop, Layers, Presentation, Rocket, Settings,
  ArrowRight, ArrowUpRight, Award, Briefcase, ChartColumn, Code, Workflow,
  Check, Copy,
  Download, Mail, Mic, PenLine, Users,
} from "lucide-react";
import { ICON_NAMES } from "../../lib/registry";

// Brand marks are not in lucide, so they are drawn inline.
function LinkedIn({ size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}
function GitHub({ size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.03c-3.34.73-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3" />
    </svg>
  );
}
function Medium({ size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
    </svg>
  );
}
function Tableau({ size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <path d="M11.654 0v2.882H9.98v.78h1.674v2.883h.831V4.442h1.674v-.78h-1.674V0zm6.968 2.274v2.132H16.95v.78h1.673v2.1h.763v-2.1h1.674v-.78h-1.674V2.274zm-13.846 0v2.132H3.103v.78h1.673v2.1h.797v-2.1h1.674v-.78H5.573V2.274zM11.67 5.956v3.164h-2.85v1.079h2.85v3.164h1.095V10.2h2.867v-1.08h-2.867V5.956zm9.142 2.98v2.131h-1.674v.78h1.674v2.116h.78v-2.116H24v-.78h-1.674V8.936zm-18.956.015v2.116H.182v.78h1.674v2.132h.78v-2.132H4.31v-.78H2.636V8.966zM6.5 11.961v2.883H4.826v.78H6.5v2.883h.83v-2.883h1.674v-.78H7.33v-2.883zm10.766.047v2.85h-1.674v1.079h1.674v2.85h1.095v-2.85h1.674v-1.08h-1.674v-2.85zM11.686 15.6v2.883h-1.674v.78h1.674V22.1h.83v-2.837h1.674v-.78h-1.674V15.6z" />
    </svg>
  );
}

const map = {
  linkedin: LinkedIn, github: GitHub, medium: Medium, tableau: Tableau, pen: PenLine, chart: ChartColumn, briefcase: Briefcase,
  award: Award, workflow: Workflow, users: Users, mic: Mic,
  handshake: Handshake, layers: Layers, rocket: Rocket, gear: Settings, graduation: GraduationCap, laptop: Laptop, presentation: Presentation,
  download: Download, mail: Mail, copy: Copy, check: Check, arrow: ArrowRight, external: ArrowUpRight,
};

// The content check reads ICON_NAMES (src/lib/registry.js); in development, warn if the two lists differ.
if (import.meta.env.DEV) {
  const drawn = [...Object.keys(map), "dot"];
  const differ = drawn.filter((n) => !ICON_NAMES.includes(n)).concat(ICON_NAMES.filter((n) => !drawn.includes(n)));
  if (differ.length) console.warn(`Icon.jsx and ICON_NAMES in src/lib/registry.js differ: ${differ.join(", ")}`);
}

export default function Icon({ name, size = 20, ...rest }) {
  if (name === "dot") return <span className="icon-dot" aria-hidden="true" />;
  const C = map[name] || Code;
  return <C size={size} aria-hidden="true" focusable="false" {...rest} />;
}
