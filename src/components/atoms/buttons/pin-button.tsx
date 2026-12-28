/* Hallmark · design-system: design.md
 *
 * Pins a row to the home page. It sits beside the row's link, never inside it:
 * a button within an anchor is invalid and would open the note on every tap. */

import { prefersReducedMotion } from "@/lib/motion";
import { togglePin, usePins, type Pin } from "@/lib/pins";
import { cn } from "@/lib/utils";
import { Pin as PinIcon } from "lucide-react";
import { useRef } from "react";

export default function PinButton({
  pin,
  onUnpin,
  className,
}: {
  pin: Pin;
  /** Takes over the removal, for a list that animates it. */
  onUnpin?: () => void;
  className?: string;
}) {
  const iconRef = useRef<SVGSVGElement>(null);
  const pinned = usePins().some(({ href }) => href === pin.href);

  const handleClick = () => {
    if (pinned && onUnpin) onUnpin();
    else togglePin(pin);
    navigator.vibrate?.(8);
    if (prefersReducedMotion()) return;
    // Pressed into the board, or pulled off it.
    iconRef.current?.animate(
      pinned
        ? [{ transform: "scale(0.8)" }, { transform: "none" }]
        : [
            { transform: "translateY(-7px) rotate(24deg) scale(1.25)" },
            { transform: "translateY(1px) rotate(0) scale(0.9)", offset: 0.55 },
            { transform: "none" },
          ],
      { duration: pinned ? 160 : 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
  };

  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={`Pin ${pin.label} to Home`}
      title={pinned ? "Unpin from Home" : "Pin to Home"}
      onClick={handleClick}
      className={cn(
        "pin-button grid h-11 w-11 place-items-center rounded-control",
        "focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-signal",
        className
      )}
    >
      <PinIcon ref={iconRef} className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}
