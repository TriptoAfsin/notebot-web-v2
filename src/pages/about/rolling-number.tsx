/* A number whose digits roll into place.
 *
 * The real value is one plain text node, so screen readers, search engines and
 * AI agents read "5,576,777" and nothing else. The visible digits are CSS
 * generated content (see .odo-strip in about.css) and never enter the text.
 *
 * Without JavaScript, or with reduced motion, `data-digit` alone puts every
 * digit in its final place. Motion only ever sets inline transforms on top. */

import { useEffect, useLayoutEffect, useRef } from "react";

const STRIP_LENGTH = 40; // digits 0-9, four times over
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const format = (value: number) => value.toLocaleString("en-US");
const prefersCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function place(strip: HTMLElement, position: number, ms = 0, delay = 0) {
  strip.style.transition = ms
    ? `transform ${ms}ms var(--ease-out) ${delay}ms`
    : "none";
  strip.style.transform = `translateY(${(-position * 100) / STRIP_LENGTH}%)`;
  strip.dataset.position = String(position);
}

export default function RollingNumber({ value }: { value: number }) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const hasRolledIn = useRef(false);
  const latest = useRef(value);
  latest.current = value;

  const roll = useRef((next: number, entrance: boolean) => {
    const strips = [
      ...(rootRef.current?.querySelectorAll<HTMLElement>(".odo-strip") ?? []),
    ];
    const digits = [...String(next)].map(Number);

    // Back to the first lap, invisibly, so there is always strip left to roll.
    const from = strips.map(strip => Number(strip.dataset.position ?? 0) % 10);
    strips.forEach((strip, i) => place(strip, from[i]));
    void rootRef.current?.offsetWidth;

    strips.forEach((strip, i) => {
      const laps = entrance ? (i < strips.length / 2 ? 1 : 2) : 0;
      let target = digits[i] + laps * 10;
      if (target < from[i]) target += 10;
      if (target !== from[i]) {
        place(strip, target, entrance ? 1600 : 800, entrance ? i * 45 : 0);
      }
    });
  });

  // Wind back to zero before first paint, then roll in once it is on screen.
  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersCalm() || !("IntersectionObserver" in window)) return;

    hasRolledIn.current = false;
    root
      .querySelectorAll<HTMLElement>(".odo-strip")
      .forEach(strip => place(strip, 0));

    // On screen is not enough: a story caption can still be waiting, fully
    // transparent, for its cue. Hold the roll until it can be seen.
    let frame = 0;
    const rollOnceVisible = () => {
      if (root.checkVisibility?.({ opacityProperty: true }) === false) {
        frame = requestAnimationFrame(rollOnceVisible);
        return;
      }
      observer.disconnect();
      hasRolledIn.current = true;
      roll.current(latest.current, true);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) rollOnceVisible();
      },
      { threshold: 0.6 }
    );
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  useBrowserLayoutEffect(() => {
    if (hasRolledIn.current) roll.current(value, false);
  }, [value]);

  const text = format(value);

  return (
    <span ref={rootRef} className="relative">
      <span className="sr-only">{text}</span>
      <span className="odo" aria-hidden="true">
        {[...text].map((char, i) => {
          // Keyed from the right, so the units column survives a change of length.
          const key = text.length - i;
          return char === "," ? (
            <span key={key} className="odo-separator" />
          ) : (
            <span key={key} className="odo-column">
              <span className="odo-strip" data-digit={char} />
            </span>
          );
        })}
      </span>
    </span>
  );
}
