/* Hallmark · design-system: design.md
 *
 * Without a boundary, one failed page file unmounts the whole app and leaves a
 * blank screen. The usual cause is an open tab asking for a file that a newer
 * release replaced, so that case repairs itself with one clean reload
 * (`notebotRecover`, defined in index.html). Anything else gets a message. */

import { Button } from "@/components/ui/button";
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

    return (
      <div
        role="status"
        className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-sm px-md text-center"
      >
        {status === "recovering" ? (
          <p className="text-ink-2">Getting the latest version…</p>
        ) : (
          <>
            <h1 className="font-display text-xl font-bold text-foreground">
              This page didn’t load
            </h1>
            <p className="text-ink-2">
              Check your connection, then try again.
            </p>
            <Button onClick={() => window.location.reload()}>Try again</Button>
          </>
        )}
      </div>
    );
  }
}
