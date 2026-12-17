import { Link, useLocation } from "react-router";
import { PageMessage } from "../components/States.tsx";

/** Any url that matches no route, e.g. a mistyped link. */
export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <PageMessage
      eyebrow="404"
      title="Page not found"
      action={
        <>
          <Link to="/" className="btn btn-accent">Go to the start page</Link>
          <Link to="/search" className="btn btn-outline-secondary">Search</Link>
        </>
      }
    >
      There is no page at <code>{pathname}</code>. The link may be old, or have a typo in it.
    </PageMessage>
  );
}
