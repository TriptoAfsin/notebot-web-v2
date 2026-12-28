/* Hallmark · design-system: design.md
 *
 * Decides when the floating support card appears. Notes, labs, question banks
 * and syllabuses open in a new tab, so the moment to ask is when the student
 * comes back from the first one and reaches for the next, never on the way to it. If it
 * opened in a background tab, a short pause stands in for the coming back. */

import {
  countOpenedItem,
  hasOpenedEnough,
  mayAskForSupport,
} from "@/lib/support-prompt";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const SupportCard = lazy(() => import("./support-card"));

/** Long enough to look back at the page first. */
const SETTLE_MS = 600;
/** Opened in a background tab: the page never went away, so there is no return. */
const BACKGROUND_MS = 2500;

const KEEP_FREE = "A student before you shared them. Help keep them free for the next batch.";

const SECTIONS: Record<string, { title: string; body: string }> = {
  notes: { title: "Got your notes?", body: KEEP_FREE },
  "lab-reports": { title: "Got your lab reports?", body: KEEP_FREE },
  "q-bank": { title: "Got your question papers?", body: KEEP_FREE },
  syllabus: {
    title: "Got your syllabus?",
    body: "It’s free for every batch. Help keep it that way for the next one.",
  },
};

/** "/notes/2/marketing" names its subject; short codes like "phy1" stay out. */
function copyFor(pathname: string) {
  const [section, , subject = ""] = pathname.split("/").filter(Boolean);
  const copy = SECTIONS[section];
  if (section === "notes" && /^[a-z]{5,14}$/i.test(subject)) {
    const name = subject[0].toUpperCase() + subject.slice(1);
    return { ...copy, title: `Got your ${name} notes?` };
  }
  return copy;
}

export default function SupportPrompt() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const seen = useRef(new Set<string>());
  const copy = copyFor(pathname);
  const isContentPage = Boolean(copy);

  useEffect(() => {
    if (!isContentPage) return;
    let timer = 0;

    const onOpen = (event: MouseEvent) => {
      if (event.type === "auxclick" && event.button !== 1) return;
      const link = (event.target as Element).closest?.<HTMLAnchorElement>(
        'main a[target="_blank"]'
      );
      if (!link || seen.current.has(link.href)) return;
      seen.current.add(link.href);
      countOpenedItem();
      askIn(BACKGROUND_MS);
    };
    const askIn = (ms: number) => {
      window.clearTimeout(timer);
      if (document.visibilityState !== "visible") return;
      if (!hasOpenedEnough() || !mayAskForSupport()) return;
      timer = window.setTimeout(() => {
        // They left in the meantime. Coming back starts the wait again.
        if (document.visibilityState === "visible") setOpen(true);
      }, ms);
    };
    const onReturn = () => askIn(SETTLE_MS);

    document.addEventListener("click", onOpen);
    document.addEventListener("auxclick", onOpen);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onOpen);
      document.removeEventListener("auxclick", onOpen);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [isContentPage]);

  const hide = useCallback(() => setOpen(false), []);

  if (!open || !copy) return null;

  return (
    <Suspense fallback={null}>
      <div className="support-rail">
        <SupportCard {...copy} escapable onGone={hide} />
      </div>
    </Suspense>
  );
}
