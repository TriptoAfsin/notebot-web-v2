import { Star } from "lucide-react";

/** Names come from the archive as typed: tidy the first letter, and draw its
 * "⭐" marker as an icon so it looks the same on every phone. */
export default function ItemLabel({ children }: { children: string }) {
  const starred = children.startsWith("⭐");
  const text = children.replace(/^⭐\uFE0F?\s*/, "");
  return (
    <>
      {starred ? (
        <>
          <Star
            className="mr-1.5 inline h-[15px] w-[15px] -translate-y-px fill-current text-tip"
            aria-hidden="true"
          />
          <span className="sr-only">Starred: </span>
        </>
      ) : null}
      {text.charAt(0).toUpperCase() + text.slice(1)}
    </>
  );
}
