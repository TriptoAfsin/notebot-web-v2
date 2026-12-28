import { cn } from "@/lib/utils";
import { useId } from "react";

const RAYS = [
  [12, 1, 12, 3],
  [12, 21, 12, 23],
  [1, 12, 3, 12],
  [21, 12, 23, 12],
  [4.2, 4.2, 5.6, 5.6],
  [18.4, 18.4, 19.8, 19.8],
  [4.2, 19.8, 5.6, 18.4],
  [18.4, 5.6, 19.8, 4.2],
] as const;

/** Sun ⇄ moon, morphed rather than swapped: the disc grows, a second circle bites
 * the crescent out of it, and the rays fold in. */
export default function ThemeMorph({
  dark,
  className,
}: {
  dark: boolean;
  className?: string;
}) {
  const maskId = useId();

  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("theme-morph h-5 w-5", className)}
      data-dark={dark}
      aria-hidden="true"
      focusable="false"
    >
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle className="theme-bite" cx="17" cy="6" r="9" fill="black" />
      </mask>
      {/* The mask is on the group, so it doesn't shrink with the disc. */}
      <g mask={`url(#${maskId})`}>
        <circle className="theme-disc" cx="12" cy="12" r="9.5" fill="currentColor" />
      </g>
      <g
        className="theme-rays"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        {RAYS.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
    </svg>
  );
}
