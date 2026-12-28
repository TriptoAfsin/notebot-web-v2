/* Build-time only: /about as static HTML for readers that don't run JavaScript.
 * Loaded by scripts/prerender-about.mjs, never imported by the app. */

import { ABOUT_META } from "@/constants/about";
import { APP_CONFIG } from "@/constants/app-config";
import { APP_PATHS } from "@/constants/path-config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";

import { AboutStory } from "./index";

export const meta = ABOUT_META;

export const structuredData = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: ABOUT_META.url,
  name: ABOUT_META.title,
  description: ABOUT_META.description,
  image: ABOUT_META.image,
  inLanguage: "en",
  mainEntity: {
    "@type": "Organization",
    name: "NoteBot",
    url: "https://butexnotebot.com/",
    logo: "https://butexnotebot.com/pwa-512x512.png",
    foundingDate: "2018-09-08",
    description:
      "Free, student-run archive of BUTEX class notes, lab reports, question papers and syllabi. Independent, not an official BUTEX service.",
    founder: {
      "@type": "Person",
      name: APP_CONFIG.founder.name,
      url: APP_CONFIG.founder.web,
      sameAs: [APP_CONFIG.founder.github],
    },
    sameAs: [
      APP_CONFIG.appLink,
      APP_CONFIG.botLink,
      APP_CONFIG.mcpLink,
      APP_CONFIG.support.github,
    ],
  },
};

export function render() {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter location={APP_PATHS.ABOUT}>
        <AboutStory />
      </StaticRouter>
    </QueryClientProvider>
  );
}
