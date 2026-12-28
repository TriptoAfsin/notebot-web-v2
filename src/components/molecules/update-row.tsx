/* Hallmark · design-system: design.md
 *
 * "Check for updates" in the menu: a newer app, and fresh notes, in one tap. */

import { applyPwaUpdate, checkForUpdate } from "@/lib/pwa-update";
import { refreshContent } from "@/lib/refresh-content";
import { cn } from "@/lib/utils";
import { ArrowUpCircle, CheckCircle2, RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

type State = "idle" | "busy" | "ready" | "current" | "offline" | "failed";

const LABEL: Record<State, string> = {
  idle: "Check for updates",
  busy: "Checking…",
  ready: "Reload to update",
  current: "You’re up to date",
  offline: "You’re offline",
  failed: "Couldn’t check",
};

const DETAIL: Partial<Record<State, string>> = {
  ready: "A new version is ready",
  current: "App and notes are the latest",
  offline: "Connect, then tap to try again",
  failed: "Tap to try again",
};

const ICON = {
  idle: RefreshCw,
  busy: RefreshCw,
  ready: ArrowUpCircle,
  current: CheckCircle2,
  offline: WifiOff,
  failed: RefreshCw,
} as const;

export default function UpdateRow() {
  const [state, setState] = useState<State>("idle");
  const Icon = ICON[state];
  const detail = DETAIL[state];

  // A version that is already waiting shouldn't need a check to find it.
  useEffect(() => {
    void navigator.serviceWorker?.getRegistration().then(registration => {
      if (registration?.waiting) setState("ready");
    });
  }, []);

  const handleClick = async () => {
    if (state === "busy") return;
    if (state === "ready") {
      setState("busy");
      void applyPwaUpdate();
      return;
    }
    setState("busy");
    const [update, isFresh] = await Promise.all([
      checkForUpdate(),
      navigator.onLine ? refreshContent() : false,
    ]);
    setState(update === "current" && !isFresh ? "failed" : update);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-busy={state === "busy"}
      className={cn(
        "press-row flex min-h-11 w-full items-center gap-sm rounded-control px-sm py-2 text-left text-base",
        "text-ink-2 transition-colors duration-short ease-out",
        "hover:bg-paper-3 hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      )}
    >
      <Icon
        size={20}
        strokeWidth={1.5}
        className={cn(
          "shrink-0",
          state === "ready" || state === "current"
            ? "text-signal"
            : "text-muted-foreground",
          state === "busy" && "animate-spin"
        )}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1" aria-live="polite">
        <span className={cn("block", state === "ready" && "font-semibold text-foreground")}>
          {LABEL[state]}
        </span>
        {detail ? (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        ) : null}
      </span>
    </button>
  );
}
