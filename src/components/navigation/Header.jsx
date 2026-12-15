import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navigation, plainName, site } from "../../lib/content";
import "./Header.css";

export default function Header() {
  // The phone menu remembers the route it was opened on, so it closes automatically on navigation.
  const [mobileAt, setMobileAt] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);
  const navRef = useRef(null);
  const { pathname } = useLocation();
  const mobileOpen = mobileAt === pathname;
  // Left the page the menu was opened on: forget it, so coming back does not reopen the menu.
  if (mobileAt !== null && !mobileOpen) setMobileAt(null);

  const isHome = pathname === "/";
  const closeMenu = () => setMobileAt(null);

  // The logo is the home button. On Home the route does not change, so close the menu and go back to the top here.
  const onLogoClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // opening in a new tab or window
    closeMenu();
    if (!isHome) return;
    e.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "instant" : "smooth" });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      // Closing the mobile menu hides its links, so send focus back to the button that opened it.
      const toggle = toggleRef.current;
      if (toggle?.getAttribute("aria-expanded") === "true") toggle.focus();
      setMobileAt(null);
    };
    // Widening the window past the phone layout hides the menu button, so close the menu too.
    const wide = window.matchMedia("(min-width: 861px)");
    const onWide = () => { if (wide.matches) setMobileAt(null); };
    onScroll();
    wide.addEventListener("change", onWide);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      wide.removeEventListener("change", onWide);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    // While the full-screen menu is open, make the page behind it (and the skip link) unreachable,
    // so keyboard and screen-reader focus stays inside the menu.
    const behind = [document.getElementById("main-content"), document.querySelector(".site-footer"), document.querySelector(".skip-link")];
    behind.forEach((el) => { if (el) el.inert = mobileOpen; });
    return () => {
      document.body.style.overflow = "";
      behind.forEach((el) => { if (el) el.inert = false; });
    };
  }, [mobileOpen]);

  // Phone menu open: focus its first link, and keep Tab and Shift+Tab inside the menu links and the close button.
  // (Escape closes it and returns focus to the button, see above.)
  useEffect(() => {
    const nav = navRef.current;
    if (!mobileOpen || !nav) return undefined;
    nav.querySelector("a[href]")?.focus();
    const onTab = (e) => {
      if (e.key !== "Tab") return;
      const items = [...nav.querySelectorAll("a[href]"), toggleRef.current].filter(Boolean);
      const at = items.indexOf(document.activeElement);
      if (e.shiftKey && at <= 0) { e.preventDefault(); items.at(-1).focus(); }
      else if (!e.shiftKey && (at === -1 || at === items.length - 1)) { e.preventDefault(); items[0].focus(); }
    };
    document.addEventListener("keydown", onTab);
    return () => document.removeEventListener("keydown", onTab);
  }, [mobileOpen]);

  const linkClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}${mobileOpen ? " menu-open" : ""}`}>
      <div className="header-inner container">
        <Link
          to="/"
          className="brand"
          aria-label={`${plainName}, home`}
          aria-current={isHome ? "page" : undefined}
          onClick={onLogoClick}
        >
          <img src={site.logo} alt="" width="59" height="30" />
        </Link>

        <nav className="main-nav" id="main-nav" aria-label="Main" ref={navRef}>
          <ul className="nav-list">
            {navigation.primary.map((item) => (
              <li key={item.path}>
                <NavLink to={item.path} className={linkClass} onClick={closeMenu}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
          <NavLink to={navigation.cta.path} className="nav-contact" onClick={closeMenu} data-track="contact_click">
            {navigation.cta.label} <ArrowUpRight size={15} aria-hidden="true" />
          </NavLink>
        </nav>

        <button
          type="button"
          ref={toggleRef}
          className="mobile-toggle"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="main-nav"
          onClick={() => setMobileAt(mobileOpen ? null : pathname)}
        >
          {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
