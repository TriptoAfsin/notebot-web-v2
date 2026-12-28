import { cn } from "@/lib/utils";

const BAR = { x: 3.5, width: 17, height: 1.8, rx: 0.9, fill: "currentColor" };

/** Menu ⇄ close, morphed rather than swapped: the outer bars meet in the middle
 * and cross while the centre one folds away. */
export default function MenuMorph({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("menu-morph h-5 w-5", className)}
      data-open={open}
      aria-hidden="true"
      focusable="false"
    >
      <rect {...BAR} y={6.1} />
      <rect {...BAR} y={11.1} />
      <rect {...BAR} y={16.1} />
    </svg>
  );
}
