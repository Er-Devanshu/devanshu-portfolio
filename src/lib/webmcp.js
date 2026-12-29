// WebMCP: offers in-browser AI agents one read-only tool with the basic facts about this site's owner.
// Does nothing in browsers without the API (https://developer.chrome.com/docs/ai/webmcp).
import { site, siteRole, currentCompany } from "./content";

export function registerAgentTools() {
  const context = document.modelContext || navigator.modelContext;
  if (!context?.registerTool) return;
  const profile = {
    name: site.name,
    role: siteRole,
    company: currentCompany,
    location: site.location,
    contactPage: `${window.location.origin}/contact`,
    profiles: site.socials.map((s) => ({ label: s.label, url: s.url })),
  };
  try {
    Promise.resolve(context.registerTool({
      name: "get_profile",
      description: `Get ${site.name}'s current role, location, contact page and public profile links.`,
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => ({ content: [{ type: "text", text: JSON.stringify(profile) }] }),
    })).catch(() => {});
  } catch {
    // The API is still a draft: a changed shape must never break the page.
  }
}
