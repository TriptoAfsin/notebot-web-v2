import react from "@vitejs/plugin-react-swc";
import path from "path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import tsconfigPaths from "vite-tsconfig-paths";

/* Code that only some visitors need, cached the first time it is used: the PDF
 * renderer, the markdown renderer and the code highlighter's languages. */
const HEAVY_CHUNKS = [
  "pdf-generator",
  "markdown",
  "core",
  "engine-javascript",
  "github-*",
  ...["bash", "css", "html", "javascript", "json", "python", "sql", "typescript"],
].map(name => `assets/${name}-*.js`);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    tsconfigPaths({ root: __dirname }),
    react(),
    VitePWA({
      /* "prompt", not "autoUpdate": a new build installs and waits, and
       * <PwaUpdatePrompt> lets the visitor apply it. autoUpdate swapped the
       * worker out mid-session, which can hand a running page chunks from a
       * build its HTML doesn't match.
       *
       * The retired-domain kill switch is unaffected — public/sw-kill.js calls
       * skipWaiting() itself rather than relying on the page to trigger it. */
      registerType: "prompt",
      workbox: {
        /* Everything the app needs to start and move between pages, saved as one
         * matching set per build. The React, query and motion chunks used to be
         * left out, so an old index.html could start without the files it needs:
         * a blank screen. HEAVY_CHUNKS stays out; precaching those once pushed
         * the download past 11 MB. */
        /* PNGs are named individually instead of swept with a recursive glob.
         * The old catch-all pulled in every PNG under public/ — including 1.1 MB
         * of icons left over from before the launcher moved to SVG glyphs, which
         * every install downloaded and nothing ever rendered. Naming them also
         * means a PNG dropped into public/ tomorrow can't silently join the
         * precache. Store screenshots (ss-1, ss-2) stay out on purpose: the
         * install UI fetches those on demand, the app never displays them. */
        globPatterns: [
          "**/*.{css,html,ico,svg,webmanifest,woff2,webp}",
          "assets/*.js",
          "pwa-*.png",
          "apple-touch-icon-*.png",
          "maskable-icon-*.png",
        ],
        /* The /about illustrations are ~1.5 MB. Only people who open that page
         * should download them. */
        globIgnores: ["story/**", ...HEAVY_CHUNKS],
        importScripts: ["/sw-rescue.js"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            /* The heavy chunks. File names carry a content hash, so a saved copy
             * is right forever and is never refreshed. After a release the host
             * may answer for a removed file with index.html and status 200: that
             * must never be saved as code. */
            urlPattern: ({ request, sameOrigin, url }) =>
              sameOrigin &&
              request.destination === "script" &&
              url.pathname.startsWith("/assets/"),
            handler: "CacheFirst",
            options: {
              cacheName: "notebot-code",
              expiration: { maxEntries: 40 },
              plugins: [
                {
                  cacheWillUpdate: async ({ response }) =>
                    response.status === 200 &&
                    /javascript/.test(response.headers.get("content-type") ?? "")
                      ? response
                      : null,
                },
              ],
            },
          },
          /* The fontshare and fonts.gstatic.com rules are gone: the fonts are
           * self-hosted now, so they're same-origin and precached by the woff2
           * glob above. Nothing requests those hosts any more. */
        ],
      },
      /* `includeAssets` is gone rather than fixed. Every entry it listed was
       * either a file that doesn't exist (mask-icon.svg, logo.png, images/*.png,
       * apple-touch-icon.png — the real one is apple-touch-icon-180x180.png) or
       * one globPatterns above already picks up. */
      manifest: {
        name: "NoteBot Web",
        short_name: "NoteBot Web",
        description:
          "NoteBOT is the flagship educational platform for BUTEX and it's related students",
        theme_color: "#ffffff",
        screenshots: [
          /* The `wide` form_factor entry pointed at ss-wide.png, which isn't in
           * public/ — Chrome logs a manifest error and drops the whole richer
           * install UI. Removed rather than left broken; add a real 1253x669
           * capture and it can come back. */
          {
            src: "ss-1.png",
            sizes: "345x747",
            type: "image/png",
            form_factor: "narrow",
            label: "NoteBot Dashboard",
          },
          {
            src: "ss-2.png",
            sizes: "345x747",
            type: "image/png",
            form_factor: "narrow",
            label: "NoteBot Dashboard 2",
          },
        ],
        icons: [
          {
            src: "pwa-64x64.png",
            sizes: "64x64",
            type: "image/png",
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    /* Split the big, rarely-changing vendors out of the app chunk so a code
     * change doesn't invalidate React and the PDF renderer along with it. */
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          query: ["@tanstack/react-query", "axios"],
          motion: ["framer-motion"],
          markdown: ["react-markdown", "remark-gfm", "remark-breaks", "marked"],
          /* @react-pdf is deliberately NOT listed. Naming it here promoted it to
           * a chunk in the entry's static graph, so Vite emitted a
           * <link rel="modulepreload"> for it and every visitor downloaded 1.4 MB
           * of PDF renderer on first paint — even though the only import of it is
           * the dynamic one behind the "Save PDF" button. Left unlisted, it lands
           * in that dynamic import's own chunk and is fetched on click. */
        },
      },
    },
    // the PDF renderer is legitimately large; warn above that, not below it
    chunkSizeWarningLimit: 900,
  },
});
