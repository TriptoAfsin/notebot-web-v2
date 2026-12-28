/* Hallmark · design-system: design.md
 *
 * Pinned items on Home, in one row that scrolls sideways, so pinning a lot never
 * pushes the launcher down. It folds away, and stays folded. An unpinned card
 * shrinks out, the rest slide over to close the gap, and a toast offers Undo. */

import PinButton from "@/components/atoms/buttons/pin-button";
import {
  FileIcon,
  FolderIcon,
} from "@/components/atoms/icons/dimensional";
import ItemLabel from "@/components/atoms/item-label";
import AppLink from "@/components/atoms/links/app-link";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import { prefersReducedMotion } from "@/lib/motion";
import { restorePin, togglePin, usePins, type Pin } from "@/lib/pins";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pin as PinIcon,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const FOLDED_KEY = "notebot-pins-folded";
const LEAVE_MS = 160;
/** The last card takes the whole section with it. */
const FOLD_MS = 240;
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

function readFolded() {
  try {
    return window.localStorage.getItem(FOLDED_KEY) === "1";
  } catch {
    return false;
  }
}

export default function PinnedStrip() {
  const pins = usePins();
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const [folded, setFolded] = useState(readFolded);
  const [closing, setClosing] = useState(false);
  const { toasts, showToast, removeToast, clearAllToasts } = useToast();
  const foldRef = useRef<HTMLButtonElement>(null);
  const leaving = useRef(new Set<string>());
  /** Where each card was just before the list changed. */
  const before = useRef<Map<string, number> | null>(null);
  const count = pins.length;

  const cards = () =>
    Array.from(trackRef.current?.children ?? []) as HTMLElement[];

  const change = (apply: () => void) => {
    before.current = new Map(
      cards().map(card => [card.dataset.href!, card.getBoundingClientRect().left])
    );
    apply();
  };

  // The cards that stay slide from where they were; a restored one grows in.
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || prefersReducedMotion()) return;
    for (const card of cards()) {
      const left = from.get(card.dataset.href!);
      const shift = left === undefined ? 0 : left - card.getBoundingClientRect().left;
      if (left === undefined) {
        card.animate([{ opacity: 0, transform: "scale(0.85)" }, {}], {
          duration: 260,
          easing: EASE_OUT,
        });
      } else if (Math.abs(shift) > 1) {
        card.animate([{ transform: `translateX(${shift}px)` }, {}], {
          duration: 320,
          easing: EASE_OUT,
        });
      }
    }
  }, [pins]);

  const unpin = (pin: Pin) => {
    if (leaving.current.has(pin.href)) return;
    leaving.current.add(pin.href);
    const card = cards().find(({ dataset }) => dataset.href === pin.href);
    const isLast = count === 1;
    const still = prefersReducedMotion();

    if (isLast) setClosing(true);
    if (!still) {
      card?.animate([{}, { opacity: 0, transform: "scale(0.8)" }], {
        duration: LEAVE_MS,
        easing: "ease-in",
        fill: "forwards",
      });
    }

    window.setTimeout(
      () => {
        // Keyboard users keep their place in the list.
        if (card?.contains(document.activeElement)) {
          const next = card.nextElementSibling ?? card.previousElementSibling;
          (next?.querySelector<HTMLElement>(".pin-button") ?? foldRef.current)?.focus();
        }
        change(() => {
          const index = togglePin(pin);
          clearAllToasts();
          showToast(
            "info",
            `Unpinned ${pin.label.replace(/^⭐\s*/u, "")}`,
            undefined,
            5000,
            { label: "Undo", onClick: () => change(() => restorePin(pin, index)) }
          );
        });
        leaving.current.delete(pin.href);
        setClosing(false);
      },
      still ? 0 : isLast ? FOLD_MS : LEAVE_MS
    );
  };

  const toggleFold = () => {
    const next = !folded;
    setFolded(next);
    try {
      window.localStorage.setItem(FOLDED_KEY, next ? "1" : "0");
    } catch {
      // Storage is blocked: it folds for this visit only.
    }
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const start = track.scrollLeft < 4;
      const end = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
      setEdges(current =>
        current.start === start && current.end === end ? current : { start, end }
      );
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    track.addEventListener("scroll", measure, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, [count]);

  const toastStack = <ToastContainer toasts={toasts} onClose={removeToast} />;
  if (count === 0) return toastStack;

  const move = (direction: 1 | -1) =>
    trackRef.current?.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.8,
      behavior: "smooth",
    });

  const arrow = cn(
    "press grid h-11 w-11 place-items-center rounded-control text-ink-2",
    "hover:bg-paper-3 disabled:pointer-events-none disabled:opacity-30",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
  );

  return (
    <>
    <section aria-label="Pinned" className="fold" data-open={!closing}>
      <div>
      <div className="mt-lg flex min-h-11 items-center gap-sm md:mt-xl">
        <h2 className="flex">
          <button
            ref={foldRef}
            type="button"
            aria-expanded={!folded}
            aria-controls="pinned-cards"
            onClick={toggleFold}
            className={cn(
              "press label-mono -mx-2 flex h-11 items-center gap-xs rounded-control px-2",
              "hover:text-foreground",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal"
            )}
          >
            <PinIcon className="h-4 w-4 fill-current text-signal" aria-hidden="true" />
            Pinned
            <span className="tabular">{count}</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform duration-short ease-out",
                folded && "-rotate-90"
              )}
              aria-hidden="true"
            />
          </button>
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-rule" />
        {folded || (edges.start && edges.end) ? null : (
          <div className="-mr-2 flex">
            <button
              type="button"
              aria-label="Earlier pins"
              className={arrow}
              disabled={edges.start}
              onClick={() => move(-1)}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="More pins"
              className={arrow}
              disabled={edges.end}
              onClick={() => move(1)}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div id="pinned-cards" className="fold" data-open={!folded} inert={folded}>
      <ul
        ref={trackRef}
        className="pin-track"
        data-start={edges.start}
        data-end={edges.end}
      >
        {pins.map(pin => {
          const Icon = pin.external ? FileIcon : FolderIcon;
          return (
            <li
              key={pin.href}
              data-href={pin.href}
              className="press-row relative"
            >
              <AppLink
                to={pin.href}
                external={pin.external}
                className="h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span className="surface-interactive flex h-full flex-col p-sm">
                  <Icon className="h-9 w-9" hue={pin.hue} />
                  <span className="mt-xs line-clamp-2 text-base font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
                    <ItemLabel>{pin.label}</ItemLabel>
                  </span>
                  <span className="mt-auto flex items-end gap-xs pt-2xs">
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                      {pin.detail}
                    </span>
                    {pin.external ? (
                      <ArrowUpRight className="row-out mb-0.5" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="row-chevron mb-0.5" aria-hidden="true" />
                    )}
                  </span>
                </span>
              </AppLink>
              <PinButton
                pin={pin}
                onUnpin={() => unpin(pin)}
                className="absolute right-1 top-1"
              />
            </li>
          );
        })}
      </ul>
      </div>
      </div>
    </section>
    {toastStack}
    </>
  );
}
