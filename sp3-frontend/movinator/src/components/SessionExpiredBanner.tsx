import { Container } from "react-bootstrap";
import { Link, useLocation } from "react-router";
import { useAuth } from "../helpers/auth-context.tsx";

/** Under the menu after the session ran out: says why the visitor was logged out, with a way back in. */
export default function SessionExpiredBanner() {
  const { sessionExpired, dismissExpired } = useAuth();
  const location = useLocation();

  // The login page says it itself, and on the signup page it does not matter.
  if (!sessionExpired || location.pathname === "/login" || location.pathname === "/signup") return null;

  return (
    <div className="bg-warning-subtle text-warning-emphasis border-bottom border-warning-subtle" role="status">
      <Container className="d-flex align-items-center gap-3 py-2 small">
        <span className="flex-grow-1">Your session expired, so you have been logged out.</span>
        {/* from: back to this page after logging in. */}
        <Link to="/login" state={{ from: location }} className="btn btn-sm btn-accent">
          Log in again
        </Link>
        <button type="button" className="btn-close" aria-label="Dismiss" onClick={dismissExpired} />
      </Container>
    </div>
  );
}
