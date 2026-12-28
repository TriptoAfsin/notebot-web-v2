/* Hallmark · design-system: design.md
 *
 * Shown where a page's content failed to load. Being offline is the common case
 * and needs different words: nothing is broken, and the content loads by itself
 * once the connection is back (`refetchOnReconnect`). */

import StatusScreen from "@/components/molecules/status-screen";
import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/use-online";
import { RotateCcw } from "lucide-react";

export default function ErrorComponent({
  message = "Something went wrong",
  hint = "NoteBot’s server didn’t answer. Try again in a moment.",
  refreshFunc,
}: {
  message?: string;
  /** One line on what to try next. */
  hint?: string;
  refreshFunc?: () => void;
}) {
  const online = useOnline();
  return (
    <StatusScreen
      mood={online ? "broken" : "offline"}
      title={online ? message : "You’re offline"}
      hint={
        online
          ? hint
          : "This page isn’t saved on your device yet. It will load when you’re back online."
      }
    >
      {refreshFunc ? (
        <Button size="lg" onClick={refreshFunc}>
          <RotateCcw aria-hidden="true" />
          Try again
        </Button>
      ) : null}
    </StatusScreen>
  );
}
