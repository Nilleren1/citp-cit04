import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router";
import { PageMessage } from "./States.tsx";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** When this changes (App passes the path), the boundary tries the page again. */
  resetKey: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches an error thrown while a page renders, so the visitor gets a message and a way on
 * instead of a blank screen. Errors in event handlers and requests are not caught here:
 * the components show those themselves.
 * A class, because React has no hook for this.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("A page crashed while rendering:", error, info.componentStack);
  }

  componentDidUpdate(prev: ErrorBoundaryProps) {
    // Another page was opened (a link in the menu, the back button): show it.
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <PageMessage
        eyebrow="Something went wrong"
        title="This page crashed"
        alert
        action={
          <>
            <button type="button" className="btn btn-accent" onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <Link to="/" className="btn btn-outline-secondary">Go to the start page</Link>
          </>
        }
      >
        Something unexpected happened while showing this page.
        {/* Only while developing: the error itself, to find the bug. */}
        {import.meta.env.DEV && <code className="d-block mt-3">{error.message}</code>}
      </PageMessage>
    );
  }
}
