/* Hallmark · design-system: design.md
 *
 * Every "something is wrong" screen: what happened, what to do, one action.
 * The NoteBot logo is used as it is; the badge's icon carries the state. */

import { cn } from "@/lib/utils";
import { FileQuestion, RefreshCw, TriangleAlert, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

const BADGE = {
  lost: FileQuestion,
  offline: WifiOff,
  broken: TriangleAlert,
  updating: RefreshCw,
} as const;

export default function StatusScreen({
  mood,
  title,
  hint,
  children,
  fullPage = false,
  className,
}: {
  mood: keyof typeof BADGE;
  title: string;
  hint?: ReactNode;
  /** The way out: one primary action, at most one secondary. */
  children?: ReactNode;
  /** It replaces the page, so its title is the page's heading. */
  fullPage?: boolean;
  className?: string;
}) {
  const Badge = BADGE[mood];
  const Title = fullPage ? "h1" : "p";
  return (
    <div
      role={mood === "updating" ? "status" : "alert"}
      className={cn(
        "status-screen mx-auto flex max-w-md flex-col items-center justify-center px-md py-xl text-center",
        fullPage && "min-h-[60vh]",
        className
      )}
    >
      <div className="relative">
        <img
          src="/notebot-web-192.webp"
          srcSet="/notebot-web-96.webp 96w, /notebot-web-192.webp 192w"
          // The header's size on purpose: that file is already loaded, so the
          // logo still shows when there is no connection to fetch another.
          sizes="40px"
          alt=""
          width={96}
          height={96}
          className="h-24 w-24"
        />
        <span className="absolute -bottom-2 -right-2 grid h-11 w-11 place-items-center rounded-full border border-rule bg-paper-2">
          <Badge
            className={cn(
              "h-5 w-5",
              mood === "broken" ? "text-danger" : "text-signal",
              mood === "updating" && "animate-spin"
            )}
            aria-hidden="true"
          />
        </span>
      </div>
      <Title className="mt-md text-balance font-display text-xl font-bold text-foreground">
        {title}
      </Title>
      {hint ? (
        <p className="mt-2xs text-balance text-base text-ink-2">{hint}</p>
      ) : null}
      {children ? (
        <div className="mt-lg flex flex-wrap justify-center gap-sm">
          {children}
        </div>
      ) : null}
    </div>
  );
}
