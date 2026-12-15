// Build-time only (never sent to the browser): scripts/prerender.mjs uses this to turn each page into HTML.
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import { pageStamp } from "./lib/pageStamp";

// Returns { html, stamp } for one address. `prerender` waits for the lazy-loaded pages.
export async function renderPage(url) {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    {
      // Keep the page in one piece; by default React moves large parts to the end and adds an inline script
      // to put them back, which the Content-Security-Policy blocks.
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError(error) { throw error; },
    }
  );
  return { html: await new Response(prelude).text(), stamp: pageStamp(url) };
}
