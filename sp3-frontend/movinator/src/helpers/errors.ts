import { ApiError } from "../services/api.ts";

/** A message to show the user for anything a request can throw. */
export function errorText(err: unknown, fallback: string): string {
  // The API hides what went wrong behind a 500, so its message tells the user nothing.
  if (err instanceof ApiError && err.status >= 500) {
    return "Something went wrong on the server. Try again in a moment.";
  }
  return err instanceof Error ? err.message : fallback;
}
