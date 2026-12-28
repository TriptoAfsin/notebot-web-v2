/* The live total. It starts from the last known figure, rolls to the real one,
 * and keeps up while it is on screen. The "+N" is always a real difference
 * between two answers from the analytics API, never a simulated tick. */

import {
  ARCHIVE_FACTS,
  PHYSICS_1_SNAPSHOT,
  REQUEST_SNAPSHOT,
} from "@/constants/about";
import {
  usePhysicsOpens,
  useRequestTotals,
} from "@/hooks/networking/content/request-totals";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

import RollingNumber from "./rolling-number";

type Source = "all" | "app" | "bot";

const SOURCES: ReadonlyArray<{ id: Source; label: string; caption: string }> = [
  {
    id: "all",
    label: "Everything",
    caption:
      "requests answered on web, app and Messenger since June 2024, and still counting",
  },
  {
    id: "app",
    label: "Web and app",
    caption: "requests answered on the website and the app since June 2024",
  },
  {
    id: "bot",
    label: "Messenger",
    caption: "requests answered on Messenger since June 2024, where it all began",
  },
];

export default function RequestStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const [watching, setWatching] = useState(false);
  const [source, setSource] = useState<Source>("all");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) =>
      setWatching(entry.isIntersecting)
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const { data: totals, dataUpdatedAt } = useRequestTotals(watching);
  const { data: physicsOpens = PHYSICS_1_SNAPSHOT } = usePhysicsOpens();

  const { app, bot } = totals ?? REQUEST_SNAPSHOT;
  const counts = { all: app + bot, app, bot };
  const active = SOURCES.find(s => s.id === source) ?? SOURCES[0];

  // Growth since the previous answer, not since the built-in snapshot.
  const previous = useRef<typeof counts | null>(null);
  const [gain, setGain] = useState<{ at: number; by: typeof counts } | null>(
    null
  );
  useEffect(() => {
    if (!dataUpdatedAt) return;
    const before = previous.current;
    previous.current = { all: app + bot, app, bot };
    if (before && app + bot > before.all) {
      setGain({
        at: dataUpdatedAt,
        by: {
          all: app + bot - before.all,
          app: app - before.app,
          bot: bot - before.bot,
        },
      });
    }
  }, [app, bot, dataUpdatedAt]);

  return (
    <section
      ref={sectionRef}
      className="story-measure story-stats"
      aria-labelledby="stats-title"
    >
      <h2 id="stats-title" className="text-title-lg font-bold md:text-3xl">
        What one nap turned into
      </h2>

      <p className="story-total">
        <RollingNumber value={counts[source]} />
        {gain && gain.by[source] > 0 ? (
          <span key={gain.at} className="story-gain" aria-hidden="true">
            +{gain.by[source]}
          </span>
        ) : null}
      </p>
      <p className="story-total-caption">{active.caption}</p>

      <div className="story-share" data-source={source} aria-hidden="true">
        <span style={{ flexGrow: app }} />
        <span style={{ flexGrow: bot }} />
      </div>

      <div
        className="story-sources"
        role="group"
        aria-label="Show requests from"
      >
        {SOURCES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === source}
            onClick={() => setSource(id)}
            className={cn(
              "h-11 whitespace-nowrap rounded-control border text-sm font-medium",
              "transition-[background-color,border-color,color,transform] duration-short ease-out",
              "active:translate-y-px active:duration-micro",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
              id === source
                ? "border-ink bg-ink text-paper"
                : "border-rule bg-paper-2 text-ink-2 hover:border-rule-2 hover:bg-paper-3"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <dl className="story-facts">
        <div>
          <dt>opens for Physics I, the most wanted subject</dt>
          <dd>
            <RollingNumber value={physicsOpens} />
          </dd>
        </div>
        <div>
          <dt>notes in the archive, {ARCHIVE_FACTS.asOf}</dt>
          <dd>
            <RollingNumber value={ARCHIVE_FACTS.notes} />
          </dd>
        </div>
        <div>
          <dt>app users, {ARCHIVE_FACTS.asOf}</dt>
          <dd>
            <RollingNumber value={ARCHIVE_FACTS.appUsers} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
