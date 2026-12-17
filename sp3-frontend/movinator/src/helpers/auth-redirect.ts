import type { Location } from "react-router";

/** What RequireAuth and useLoginRedirect put in location.state when they send someone to log in. */
export interface AuthRedirectState {
  /** The page to go back to after logging in. */
  from?: Location;
}

/**
 * Where to go after logging in or signing up: back to the page the visitor came from,
 * with its query (a search, a page number), or else the start page.
 */
export function returnPath(state: unknown): string {
  const from = (state as AuthRedirectState | null)?.from;
  // Going "back" to a login or signup page would only show the form again.
  if (!from || from.pathname === "/login" || from.pathname === "/signup") return "/";
  return from.pathname + from.search + from.hash;
}
