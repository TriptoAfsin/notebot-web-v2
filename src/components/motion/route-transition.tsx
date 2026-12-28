/* Moving between pages.
 *
 * The new page appears at once and slides a few pixels from the direction you
 * went: from the right going deeper, from the left coming back. Nothing waits for
 * the old page to leave, and taps work throughout. The icon you tapped on the
 * launcher travels into the new page's title.
 *
 * This replaced two mechanisms that never ran: `viewTransition` on links is
 * ignored by <BrowserRouter>, and its presence turned the Framer fallback off.
 *
 * It also owns scroll position. A new page used to open wherever the last one
 * was scrolled to; now it opens at the top, and Back returns to your place. */

import { takeFlight } from "@/lib/icon-flight";
import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const POSITIONS_KEY = "notebot-scroll";
/** How long Back keeps trying while a list is still arriving. */
const RESTORE_MS = 800;

const depthOf = (pathname: string) => pathname.split("/").filter(Boolean).length;

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(POSITIONS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** Scrolls to `top` as soon as the page is tall enough. Any touch cancels it. */
function restoreScroll(top: number) {
  const started = performance.now();
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const attempt = () => {
    window.scrollTo(0, top);
    const arrived = Math.abs(window.scrollY - top) < 2;
    if (arrived || performance.now() - started > RESTORE_MS) stop();
    else frame = requestAnimationFrame(attempt);
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  attempt();
  return stop;
}

export default function RouteTransition({ children }: { children: ReactNode }) {
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const pageRef = useRef<HTMLDivElement>(null);
  const previousPath = useRef<string | null>(null);
  const positions = useRef<Record<string, number> | null>(null);
  positions.current ??= readPositions();
  // The first entry of a tab always has the key "default", whatever the page.
  const place = `${key}:${pathname}`;

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const save = () => {
      try {
        sessionStorage.setItem(POSITIONS_KEY, JSON.stringify(positions.current));
      } catch {
        // Only costs the scroll position after a reload.
      }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  useLayoutEffect(() => {
    const from = previousPath.current;
    previousPath.current = pathname;

    let stopRestoring: (() => void) | undefined;
    if (navigationType === "POP") {
      const top = positions.current?.[place];
      if (top !== undefined || !hash) stopRestoring = restoreScroll(top ?? 0);
    } else if (!hash && from !== pathname) {
      window.scrollTo(0, 0);
    }

    // After the scroll settles, so the icon's landing spot is measured right.
    const page = pageRef.current;
    if (page && from !== null && from !== pathname && !prefersReducedMotion()) {
      const step = depthOf(pathname) - depthOf(from);
      const landing = page.querySelector<HTMLElement>("[data-landing]");
      const takeoff = takeFlight(pathname);
      if (landing && takeoff) {
        const to = landing.getBoundingClientRect();
        landing.animate(
          [
            {
              transformOrigin: "0 0",
              transform: `translate(${takeoff.left - to.left}px, ${takeoff.top - to.top}px) scale(${takeoff.width / to.width})`,
            },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 360, easing: EASE_OUT }
        );
      } else if (step !== 0) {
        page.animate(
          [
            { transform: `translateX(${step > 0 ? 16 : -16}px)` },
            { transform: "none" },
          ],
          { duration: 260, easing: EASE_OUT }
        );
      }
    }

    const remember = () => {
      if (positions.current) positions.current[place] = window.scrollY;
    };
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      stopRestoring?.();
      window.removeEventListener("scroll", remember);
    };
  }, [place, pathname, hash, navigationType]);

  return <div ref={pageRef}>{children}</div>;
}
