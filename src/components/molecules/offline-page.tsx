import StatusScreen from "@/components/molecules/status-screen";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

const reload = () => window.location.reload();

/** The page's own code never arrived, so only a reload can bring it. */
export default function OfflinePage() {
  useEffect(() => {
    window.addEventListener("online", reload);
    return () => window.removeEventListener("online", reload);
  }, []);
  return (
    <StatusScreen
      fullPage
      mood="offline"
      title="You’re offline"
      hint="This page will load by itself when you’re back online."
    >
      <Button size="lg" onClick={reload}>
        Try again
      </Button>
    </StatusScreen>
  );
}
