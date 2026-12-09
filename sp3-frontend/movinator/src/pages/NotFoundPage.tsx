import { Link, useLocation } from "react-router";

/** Any url that matches no route, e.g. a mistyped link. */
export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <>
      <h1>Page not found</h1>
      <p>There is no page at {pathname}.</p>
      <Link to="/">Go to the start page</Link>
    </>
  );
}
