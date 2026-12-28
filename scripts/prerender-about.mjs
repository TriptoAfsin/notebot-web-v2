/* Writes dist/about.html: the normal app shell plus the whole /about page as
 * real HTML, with its own title, description and structured data.
 *
 * The site is client-rendered, so crawlers and AI agents that don't run
 * JavaScript used to get an empty page. Both hosts (Railway and Netlify) serve
 * /about from about.html when it exists. In a browser the app boots as usual and
 * removes the static copy once the live page has mounted (see AboutPage).
 *
 * Runs after `vite build`, so the service worker's precache never includes it. */

import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const DIST = new URL("../dist/", import.meta.url);
const BUNDLE = new URL("../node_modules/.prerender/", import.meta.url);

const escape = text =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`about.html: no match for ${pattern}`);
  return html.replace(pattern, () => replacement);
}

try {
  // Bundle every dependency: some only ship CommonJS that Node can't name-import.
  await build({
    logLevel: "error",
    ssr: { noExternal: true },
    build: {
      ssr: "src/pages/about/prerender.tsx",
      outDir: fileURLToPath(BUNDLE),
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: {
        output: { entryFileNames: "about.mjs", manualChunks: undefined },
      },
    },
  });
  const { meta, render, structuredData } = await import(
    new URL("about.mjs", BUNDLE)
  );

  // The page's own stylesheet is a separate chunk that only its JS would load.
  const assets = await readdir(new URL("assets/", DIST));
  let pageCss;
  for (const file of assets.filter(name => name.endsWith(".css"))) {
    const css = await readFile(new URL(`assets/${file}`, DIST), "utf8");
    if (css.includes(".story-caption")) pageCss = file;
  }
  if (!pageCss) throw new Error("about.html: the /about stylesheet is missing");

  let html = await readFile(new URL("index.html", DIST), "utf8");
  const title = escape(meta.title);
  const description = escape(meta.description);

  html = replaceOnce(html, /<title>.*?<\/title>/s, `<title>${title}</title>`);
  html = replaceOnce(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${description}" />`
  );
  for (const [key, value] of [
    ["og:title", title],
    ["og:description", description],
    ["og:image", meta.image],
    ["twitter:title", title],
    ["twitter:description", description],
    ["twitter:image", meta.image],
  ]) {
    html = replaceOnce(
      html,
      new RegExp(`<meta\\s+property="${key}"\\s+content="[^"]*"\\s*/?>`),
      `<meta property="${key}" content="${value}" />`
    );
  }

  const json = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  html = replaceOnce(
    html,
    /<\/head>/,
    `<link rel="canonical" href="${meta.url}" />
    <meta property="og:url" content="${meta.url}" />
    <link rel="stylesheet" crossorigin href="/assets/${pageCss}" />
    <script type="application/ld+json">${json}</script>
  </head>`
  );
  // h-16 stands in for the app header, so nothing moves when it arrives.
  html = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    `<div id="prerendered"><div class="h-16"></div><main>${render()}</main></div>
    <div id="root"></div>`
  );

  await writeFile(new URL("about.html", DIST), html);
  console.log(`prerendered /about (${Math.round(html.length / 1024)} KB)`);
} finally {
  await rm(BUNDLE, { recursive: true, force: true });
}
