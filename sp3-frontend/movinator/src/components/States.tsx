import type { ReactNode } from "react";

/**
 * A spinner with text, while a page or a section is loading.
 * page: centred with room around it, for a whole page instead of a section.
 */
export function Loading({ label = "Loading…", page = false }: { label?: string; page?: boolean }) {
  return (
    <div
      className={`d-flex align-items-center gap-2 text-secondary ${page ? "justify-content-center py-5" : "py-2"}`}
      role="status"
    >
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** What went wrong, with a Try again button when trying again can help. */
export function ErrorState({ message, onRetry, className = "" }: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={`alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 ${className}`}
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** A page with one message and a way on, e.g. for a title that does not exist or a page that crashed. */
export function PageMessage({ eyebrow, title, children, action, alert = false }: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  /** Read out by screen readers at once: for errors. */
  alert?: boolean;
}) {
  return (
    <div className="text-center mx-auto py-5" style={{ maxWidth: 560 }} role={alert ? "alert" : undefined}>
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h1 className="h2 mb-3">{title}</h1>
      <p className="text-secondary mb-4">{children}</p>
      {action && <div className="d-flex justify-content-center flex-wrap gap-2">{action}</div>}
    </div>
  );
}
