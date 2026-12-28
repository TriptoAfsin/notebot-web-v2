/* Hallmark · macrostructure: Index-First · design-system: design.md
 *
 * The index row. Hairline surface, one hover signal (border + fill shift), an
 * accent rail that grows on hover, and a small press on touch. Names wrap instead
 * of being cut: exam results differ only in their last few words. */

import PinButton from "@/components/atoms/buttons/pin-button";
import ItemLabel from "@/components/atoms/item-label";
import AppLink, { type PrefetchTarget } from "@/components/atoms/links/app-link";
import type { Pin } from "@/lib/pins";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export default function NavigationLinkCard({
  path,
  label,
  isExternal = false,
  url = "",
  icon,
  meta,
  prefetch,
  pin,
}: {
  url?: string;
  path: string;
  label: string;
  isExternal?: boolean;
  icon?: ReactNode;
  meta?: string;
  prefetch?: PrefetchTarget;
  /** Makes the row pinnable to Home. */
  pin?: Pick<Pin, "detail" | "hue">;
}) {
  const href = isExternal ? url : path;

  return (
    <div className="press-row relative h-full">
      <AppLink
        to={href}
        external={isExternal}
        prefetch={isExternal ? undefined : prefetch}
        className="h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        <div
          className={cn(
            "surface-interactive relative flex h-full min-h-[4rem] items-center gap-sm overflow-hidden px-md py-sm",
            pin && "pr-20"
          )}
        >
          {/* The accent rail — scales from the vertical centre on hover/focus. */}
          <span aria-hidden="true" className="row-rail" />

          {icon ? <span className="shrink-0">{icon}</span> : null}

          <span className="flex min-w-0 flex-1 flex-col gap-2xs">
            <span className="text-base font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
              <ItemLabel>{label}</ItemLabel>
            </span>
            {meta ? <span className="label-mono truncate">{meta}</span> : null}
          </span>

          {isExternal ? (
            <ArrowUpRight
              className={cn("row-out", pin && "absolute right-4")}
              aria-hidden="true"
            />
          ) : (
            <ChevronRight
              className={cn("row-chevron", pin && "absolute right-4")}
              aria-hidden="true"
            />
          )}
        </div>
      </AppLink>

      {pin ? (
        <PinButton
          pin={{ ...pin, href, label, external: isExternal }}
          className="absolute right-8 top-1/2 -translate-y-1/2"
        />
      ) : null}
    </div>
  );
}
