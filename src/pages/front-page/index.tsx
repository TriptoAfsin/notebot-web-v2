/* Hallmark · macrostructure: Catalogue · theme: Cobalt (brand-anchored)
 * design-system: design.md · designed-as-app
 *
 * The launcher. Mark and wordmark on top, then the tile grid — now split into
 * two labelled sections (Study, then Extras) instead of one undifferentiated
 * run of ten. Tiles carry the authored 3D glyph set; the grid is explicitly
 * centred in a max-width track (it was drifting right on wide viewports); the
 * entrance is one staggered reveal rather than a whole-block slide.
 */

import BrandLogo from "@/components/atoms/brand-logo";
import IconLinkButton, {
  IconLinkBanner,
} from "@/components/atoms/buttons/icon-link-button";
import PinnedStrip from "@/components/molecules/pinned-strip";
import { APP_CONFIG } from "@/constants/app-config";
import {
  LAUNCHER_ITEMS,
  LAUNCHER_SECTIONS,
  type LauncherSection,
} from "@/constants/content-config";
import { labLevelQuery } from "@/hooks/networking/content/lab-report-level-details";
import { noteLevelQuery } from "@/hooks/networking/content/note-level-details";
import { syllabusRootQuery } from "@/hooks/networking/content/syllabus";
import { staggerStyle } from "@/lib/motion";
import { preloadRoutesWhenIdle } from "@/lib/route-chunks";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

/* Hovering a tile warms the page behind it, so the first browse screen usually
 * paints from cache. Only the routes that fetch on mount are listed. */
const PREFETCH = {
  notes: noteLevelQuery(1),
  "lab-reports": labLevelQuery(1),
  syllabus: syllabusRootQuery(),
} as const;

function itemsIn(section: LauncherSection) {
  return LAUNCHER_ITEMS.filter(item => item.section === section);
}

/** The launcher's own destinations — every tile that stays in the app. */
const INTERNAL_TILE_PATHS = LAUNCHER_ITEMS.filter(item => !item.isExternal).map(
  item => item.href
);

export default function FrontPage() {
  let revealIndex = 0;

  /* Hover warms a tile on a desktop, but a phone has no hover and the gap
   * between touchstart and click is far too short to cover a cold fetch. Since
   * this screen exists to send you somewhere else, warm its destinations as soon
   * as the browser is idle. Skipped under Data Saver and on 2G. */
  useEffect(() => preloadRoutesWhenIdle(INTERNAL_TILE_PATHS), []);

  return (
    <div className="mx-auto w-full max-w-5xl px-md pt-md md:px-lg md:pb-2xl md:pt-xl">
      <div className="flex flex-col items-center">
        <BrandLogo className="h-16 w-16 md:h-24 md:w-24" width={96} height={96} />
        <h1 className="mt-2xs font-display text-xl md:mt-sm font-bold tracking-tight">
          {APP_CONFIG.name}
        </h1>
      </div>

      <PinnedStrip />

      {LAUNCHER_SECTIONS.map(section => {
        const items = itemsIn(section.id);
        if (items.length === 0) return null;

        return (
          <section key={section.id} className="mt-lg md:mt-xl">
            {/* hairline rule carries the section break; the label rides on it */}
            <div className="mb-sm flex items-center gap-sm md:mb-md">
              <h2 className="label-mono">{section.label}</h2>
              <span aria-hidden="true" className="h-px flex-1 bg-rule" />
            </div>

            <div className="grid grid-cols-3 gap-sm md:gap-md md:grid-cols-4 lg:grid-cols-6">
              {items.map(item => {
                const index = revealIndex++;
                // Seventh of three columns: on a phone it gets its own row.
                const isWide = item.id === "submit";
                return (
                  <div
                    key={item.id}
                    className={cn("reveal min-w-0", isWide && "max-md:col-span-3")}
                    style={staggerStyle(index)}
                  >
                    {isWide ? (
                      <div className="md:hidden">
                        <IconLinkBanner
                          path={item.href}
                          label={item.title}
                          hint={item.hint}
                          icon={<item.Icon />}
                        />
                      </div>
                    ) : null}
                    <div className={cn(isWide && "max-md:hidden")}>
                    <IconLinkButton
                      path={item.href}
                      label={item.title}
                      isExternal={item.isExternal}
                      prefetch={PREFETCH[item.id as keyof typeof PREFETCH]}
                      // no size class: the tile sizes the glyph to the space
                      // left after the label, so labels can't be cropped
                      icon={<item.Icon />}
                    />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
