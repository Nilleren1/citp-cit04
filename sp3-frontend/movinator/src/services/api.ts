// The shared fetch: base url, JSON and error handling. Only files in services/ call the API.

import type { ApiErrorBody } from '../types.ts';

// Vite types environment variables as any, and the variable is missing without a .env.local.
const API_URL: string | undefined = import.meta.env.VITE_API_URL;

/** An error response from the API, with a message that can be shown to the user. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** The API's next and prev links are full urls and are used as they are; paths get the base url. */
function toUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  // Without this check the request would go to the Vite server, which answers with index.html.
  if (!API_URL) throw new Error('VITE_API_URL is not set. Copy .env.example to .env.local and restart.');
  return API_URL + pathOrUrl;
}

async function toApiError(res: Response): Promise<ApiError> {
  const fallback = `The server answered with an error (${res.status}).`;
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>;
    return new ApiError(res.status, body.message ?? fallback);
  } catch {
    // Not from our API's error handler, e.g. an HTML page from something in between.
    return new ApiError(res.status, fallback);
  }
}

/** GET a path ("/titles?limit=10") or a full url from the API, and return the JSON body. */
export async function apiGet<T>(pathOrUrl: string): Promise<T> {
  const url = toUrl(pathOrUrl);

  let res: Response;
  try {
    res = await fetch(url);
  } catch (err) {
    // The browser also ends up here when CORS blocks the response.
    throw new Error('Could not reach the server. Is the backend running?', { cause: err });
  }

  // fetch does not throw on 404, 500 and so on.
  if (!res.ok) throw await toApiError(res);

  try {
    // The shape is not checked: we trust our own backend to return what types.ts says.
    return (await res.json()) as T;
  } catch (err) {
    throw new Error('The server sent a response that could not be read.', { cause: err });
  }
}
