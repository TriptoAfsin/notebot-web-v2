/* Hallmark · design-system: design.md
 *
 * Tex-GPT at work: three threads weaving, a shimmering label and the real time
 * so far. The API answers in one piece, so there is no progress to report and
 * the row doesn't pretend to have any. */

import TexGptMark from "@/components/atoms/icons/tex-gpt-mark";
import { ICON_HUE } from "@/components/atoms/icons/dimensional";
import { useEffect, useState } from "react";

const SLOW_AFTER_S = 12;

/** One wave is 60 units wide; each thread slides by exactly one, seamlessly. */
const wave = (height: number) =>
  `M-60 20q15${height} 30 0${"t30 0".repeat(15)}`;

const THREADS = [
  { hue: ICON_HUE.notes, d: wave(-30), duration: "1.7s", delay: "0s" },
  { hue: ICON_HUE.labs, d: wave(-18), duration: "2.3s", delay: "-1.6s" },
  { hue: ICON_HUE.syllabus, d: wave(-24), duration: "2.9s", delay: "-1s" },
] as const;

export default function ThinkingRow() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(
      () => setSeconds(Math.floor((Date.now() - started) / 1000)),
      1000
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="thinking flex gap-sm">
      <TexGptMark className="mt-0.5 h-8 w-8 shrink-0" />
      <div className="min-w-0 flex-1 pt-1.5">
        <p className="flex items-baseline gap-sm text-base font-medium">
          <span role="status" className="label-working">
            {seconds < SLOW_AFTER_S
              ? "Searching NoteBot’s documents"
              : "Still working on your answer"}
          </span>
          <span
            className="tabular text-sm font-normal text-muted-foreground"
            aria-hidden="true"
          >
            {seconds > 0 ? `${seconds}s` : null}
          </span>
        </p>
        <svg
          viewBox="0 0 320 40"
          className="weave mt-xs h-10 w-full max-w-xs"
          aria-hidden="true"
        >
          {THREADS.map(({ hue, d, duration, delay }) => (
            <path
              key={hue}
              d={d}
              style={{
                ["--tile-hue" as string]: hue,
                animationDuration: duration,
                animationDelay: delay,
              }}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
