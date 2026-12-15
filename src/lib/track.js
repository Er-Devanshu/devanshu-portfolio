// Click events for analytics, ready for later. Nothing is sent anywhere: there is no analytics on the site.
// Links and buttons that matter carry data-track="<event>" (contact_click, linkedin_click, email_click,
// email_copy, cv_download), and track() also fires a "site:track" event on document with the same name.
// To wire up Google Analytics 4 later, see "Analytics" in the root README: either let Google Tag Manager listen
// for clicks on [data-track], or add one listener:
//   document.addEventListener("site:track", (e) => gtag("event", e.detail.event, e.detail));
export function track(event, detail = {}) {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new CustomEvent("site:track", { detail: { event, ...detail } }));
}

// The event name for a link, from where it goes.
export function trackName(to) {
  const url = String(to || "");
  if (/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(url)) return "linkedin_click";
  if (url === "/contact" || url.startsWith("/contact#")) return "contact_click";
  if (url.startsWith("mailto:")) return "email_click";
  if (/\.pdf$/i.test(url)) return "cv_download";
  return undefined;
}
