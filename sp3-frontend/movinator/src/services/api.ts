import type { ApiErrorBody } from "../../../../sp2-backend/src/dto/types.ts";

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
  if (!API_URL)
    throw new Error(
      "VITE_API_URL is not set. Copy .env.example to .env.local and restart.",
    );
  return API_URL + pathOrUrl;
}

export function withQuery(
  path: string,
  params: Record<string, string | number | undefined> = {},
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const s = query.toString();
  return s ? `${path}?${s}` : path;
}

async function toApiError(res: Response): Promise<ApiError> {
  const fallback = `The server answered with an error (${res.status}).`;
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>;
    // A 400 only says "The request is not valid."; what was wrong is in details.
    const message = body.details?.length
      ? body.details.map((d) => d.message).join(" ")
      : body.message;
    return new ApiError(res.status, message ?? fallback);
  } catch {
    // Not from our API's error handler, e.g. an HTML page from something in between.
    return new ApiError(res.status, fallback);
  }
}

const TOKEN_KEY = "token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** anonymous: send the request without the token, so the API doesn't know who is asking. */
type RequestOptions = { anonymous?: boolean };

async function request<T>(
  method: string,
  pathOrUrl: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const url = toUrl(pathOrUrl);
  const headers: Record<string, string> = {};
  const token = options.anonymous ? null : tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    throw new Error("Could not reach the server. Is the backend running?", {
      cause: err,
    });
  }

  if (!res.ok) throw await toApiError(res);

  try {
    // A 204, or a 201 with only a Location header, has no body.
    const text = await res.text();
    return (text === "" ? undefined : JSON.parse(text)) as T;
  } catch (err) {
    throw new Error("The server sent a response that could not be read.", {
      cause: err,
    });
  }
}

/** The id at the end of a resource url from the API: http://localhost:3000/titles/tt0111161 → tt0111161. */
export function idFromUrl(url: string): string {
  return url.split("/").pop() ?? "";
}

export const apiGet = <T>(path: string, options?: RequestOptions) =>
  request<T>("GET", path, undefined, options);
export const apiPost = <T>(path: string, body?: unknown) =>
  request<T>("POST", path, body);
export const apiPut = <T>(path: string, body?: unknown) =>
  request<T>("PUT", path, body);
export const apiPatch = <T>(path: string, body?: unknown) =>
  request<T>("PATCH", path, body);
export const apiDelete = (path: string) => request<void>("DELETE", path);
