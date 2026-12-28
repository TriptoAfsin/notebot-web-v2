/* Hallmark · design-system: design.md
 *
 * Without a boundary, one failed page file unmounts the whole app and leaves a
 * blank screen. The usual cause is an open tab asking for a file that a newer
 * release replaced, so that case repairs itself with one clean reload
 * (`notebotRecover`, defined in index.html). Anything else gets a message. */

import { Button } from "@/components/ui/button";
import OfflinePage from "@/components/molecules/offline-page";
import StatusScreen from "@/components/molecules/status-screen";
import { Component, type ReactNode } from "react";

declare global {
  interface Window {
    /** Drops the stale worker and code cache, then reloads. False if it can't. */
    notebotRecover?: () => boolean;
  }
}

/** Chrome, Firefox and Safari word it differently; Vite adds the CSS one. */
const MISSING_FILE =
  /dynamically imported module|importing a module script|unable to preload css|valid javascript mime type/i;

const reload = () => window.location.reload();

type Props = {
  children: ReactNode;
  /** Clears the error when this changes, so other pages keep working. */
  resetKey?: string;
  /** Render nothing on failure, for extras the page is fine without. */
  silent?: boolean;
};

type State = { status: "ok" | "recovering" | "failed" };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { status: "ok" };

  static getDerivedStateFromError(): State {
    return { status: "failed" };
  }

  componentDidCatch(error: unknown) {
    if (this.props.silent) return;
    const message = error instanceof Error ? error.message : String(error);
    if (MISSING_FILE.test(message) && window.notebotRecover?.()) {
      this.setState({ status: "recovering" });
    }
  }

  componentDidUpdate(previous: Props) {
    if (
      previous.resetKey !== this.props.resetKey &&
      this.state.status === "failed"
    ) {
      this.setState({ status: "ok" });
    }
  }

  render() {
    const { status } = this.state;
    if (status === "ok") return this.props.children;
    if (this.props.silent) return null;

    if (status === "recovering") {
      return (
        <StatusScreen
          fullPage
          mood="updating"
          title="Getting the latest version…"
        />
      );
    }
    if (!navigator.onLine) return <OfflinePage />;
    return (
      <StatusScreen
        fullPage
        mood="broken"
        title="This page stopped working"
        hint="It’s our fault, not yours. Reloading usually fixes it."
      >
        <Button size="lg" onClick={reload}>
          Reload
        </Button>
        <Button asChild size="lg" variant="outline">
          {/* A full load, so nothing broken is carried over. */}
          <a href="/">Go to Home</a>
        </Button>
      </StatusScreen>
    );
  }
}
