// Photos of persons, from TMDB (The Movie Database), not from our database.
// Only this module talks to TMDB, so the TMDB_API_KEY in .env never leaves the server:
// the browser asks GET /persons/:nconst/photo and gets back the image url.

const IMAGE_BASE = 'https://image.tmdb.org/t/p/';
// 185 pixels wide, enough for the cards in the frontend.
const SIZE = 'w185';

/** TMDB could not be reached or answered with an error, e.g. 429 when its rate limit is hit. */
export class TmdbError extends Error {}

// TMDB's find looks a person up by IMDb id (our nconst); person_results is empty if TMDB does not know them.
interface FindResult {
  person_results?: { profile_path: string | null }[];
}

// The answers so far, shared by every client while the server runs, so TMDB is asked about each
// person only once. The promise is kept, not the result, so a second request for the same person
// waits for the first one instead of asking TMDB again. A restart empties it.
const cache = new Map<string, Promise<string | null>>();

/** The url of the person's photo, or null if TMDB has none. */
export function find(nconst: string): Promise<string | null> {
  let photo = cache.get(nconst);
  if (photo === undefined) {
    photo = lookUp(nconst);
    // A failed lookup is forgotten, so it is tried again the next time.
    photo.catch(() => cache.delete(nconst));
    cache.set(nconst, photo);
  }
  return photo;
}

async function lookUp(nconst: string): Promise<string | null> {
  // Read here and not when the module loads, so the API still starts without a key: only photos fail.
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new Error('TMDB_API_KEY is not set in .env, so photos cannot be looked up.');

  let res: Response;
  try {
    // The timeout keeps a TMDB that does not answer from holding up our response.
    res = await fetch(
      `https://api.themoviedb.org/3/find/${nconst}?external_source=imdb_id&api_key=${apiKey}`,
      { signal: AbortSignal.timeout(5000) },
    );
  } catch (err) {
    throw new TmdbError('TMDB could not be reached.', { cause: err });
  }

  // fetch does not throw on errors. The message leaves out the url, because it holds the key.
  if (!res.ok) throw new TmdbError(`TMDB answered with ${res.status}.`);

  const data = (await res.json()) as FindResult;
  const path = data.person_results?.[0]?.profile_path ?? null;
  return path === null ? null : IMAGE_BASE + SIZE + path;
}
