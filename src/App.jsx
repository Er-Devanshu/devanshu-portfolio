import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Routes, Route, matchPath, useLocation, useNavigationType } from "react-router-dom";
import SiteLayout from "./layouts/SiteLayout";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import HomePage from "./pages/HomePage";
import { NOT_FOUND_FILE, PAGES as REGISTERED_PAGES } from "./lib/registry";

// Page files load when they are needed. If one can't be loaded while moving around the site (usually because a new
// version went live and the old file is gone), load the address in full: the server then sends the current page as
// finished HTML. This can't loop, because a first visit goes through App.preload, which never reloads.
const lazyPage = (load) => {
  let loaded = null;
  const get = () => load().then((mod) => { loaded = mod; return mod; });
  const getOrReload = () => get().catch((err) => {
    if (import.meta.env.DEV) throw err;
    window.location.reload();
    return new Promise(() => {});
  });
  // A page that was preloaded is handed over at once, so React never shows the fallback for it.
  const Page = lazy(() => (loaded ? { then: (done) => done(loaded) } : getOrReload()));
  Page.preload = get;
  return Page;
};

// Every page and its file are listed once, in src/lib/registry.js (the build scripts read the same list).
const pageFiles = import.meta.glob(["./pages/*Page.jsx", "!./pages/HomePage.jsx"]);
const pageFile = (name) => {
  const load = pageFiles[`./pages/${name}.jsx`];
  if (!load) throw new Error(`src/pages/${name}.jsx is listed in src/lib/registry.js but does not exist.`);
  return load;
};
const NotFoundPage = lazyPage(pageFile(NOT_FOUND_FILE));
const PAGES = REGISTERED_PAGES.map(({ path, file }) => ({ path, Page: file === "HomePage" ? HomePage : lazyPage(pageFile(file)) }));

function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  const goingBack = useNavigationType() === "POP";
  const places = useRef(new Map()); // how far down each visited page was, for Back and Forward
  const shown = useRef(pathname);
  const part = useRef(hash);
  useEffect(() => { part.current = hash; }, [hash]);
  useEffect(() => {
    // First page: leave the scroll position alone, the visitor may already be reading the prerendered HTML.
    if (shown.current === pathname) return undefined;
    shown.current = pathname;
    const place = goingBack ? places.current.get(key) : undefined;
    window.scrollTo(0, place ?? 0);
    // On in-app navigation: tell screen readers which page opened and move focus to its heading.
    // Pages load lazily, so wait briefly for the new <h1>.
    let tries = 0;
    const timer = setInterval(() => {
      // A link to one part of a page (/projects#...) goes to that part, any other link to the heading.
      const target = part.current && document.getElementById(part.current.slice(1));
      const h1 = target || document.querySelector("#main-content h1");
      tries += 1;
      if (!h1 && tries < 30) return;
      clearInterval(timer);
      const announcer = document.getElementById("route-announcer");
      if (announcer) announcer.textContent = document.title;
      if (h1) {
        if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
        if (place !== undefined) window.scrollTo(0, place);
        else if (target) h1.scrollIntoView({ block: "center" });
        h1.focus({ preventScroll: true });
      }
    }, 50);
    return () => clearInterval(timer);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps -- key and goingBack belong to this pathname
  useEffect(() => {
    const visited = places.current;
    const note = () => visited.set(key, window.scrollY);
    window.addEventListener("scroll", note, { passive: true });
    return () => window.removeEventListener("scroll", note);
  }, [key]);
  return null;
}

// The panel that lifts away when another page opens (motion.css). Not on the first page of a visit.
function Curtain() {
  const { pathname } = useLocation();
  const [first] = useState(pathname);
  const [moved, setMoved] = useState(false);
  if (!moved && pathname !== first) setMoved(true);
  return moved ? <div key={pathname} className="curtain" aria-hidden="true" /> : null;
}

// Prerendered pages show their scroll-reveal content straight away (html.prerendered, see scripts/prerender.mjs),
// so nothing is missing on a slow phone or without JavaScript. Once the page is interactive, keep what is already
// on screen visible and hand the rest to useReveal().
function RevealHandover() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("prerendered")) return;
    document.querySelectorAll(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
    });
    html.classList.remove("prerendered");
  }, []);
  return null;
}

// Starts loading a page when its link is pointed at, touched or focused, so it opens at once.
function PreloadLinks() {
  useEffect(() => {
    const onIntent = (e) => {
      const href = e.target.closest?.("a")?.getAttribute("href");
      if (href?.startsWith("/") && !/\.\w+$/.test(href)) App.preload(href.split(/[?#]/)[0]).catch(() => {});
    };
    const events = ["pointerover", "touchstart", "focusin"];
    events.forEach((name) => document.addEventListener(name, onIntent, { passive: true }));
    return () => events.forEach((name) => document.removeEventListener(name, onIntent));
  }, []);
  return null;
}

// The router is added by main.jsx (browser) and entry-server.jsx (build).
export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <ScrollToTop />
      <PreloadLinks />
      <Curtain />
      <div className="read-bar" aria-hidden="true" />
      <SiteLayout>
        <ErrorBoundary pathname={pathname}>
        <Suspense fallback={<div role="status" style={{ minHeight: "70vh" }}><span className="visually-hidden">Loading page…</span></div>}>
          <Routes>
            {PAGES.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <RevealHandover />
        </Suspense>
        </ErrorBoundary>
      </SiteLayout>
    </>
  );
}

// Loads the code of the page at this address (Home is always included).
App.preload = async (pathname) => {
  const { Page } = PAGES.find(({ path }) => matchPath(path, pathname)) || { Page: NotFoundPage };
  await Page.preload?.();
};
