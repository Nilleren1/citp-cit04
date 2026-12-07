const TMDB_KEY: string | undefined = import.meta.env.VITE_TMDB_KEY;
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w185';

const cache = new Map<string, string | null>();

/** The TMDB photo url for a person, or null if there is none (the UI shows a placeholder). */
export async function getPersonPhoto(nconst: string): Promise<string | null> {
  if (!TMDB_KEY) return null;
  if (cache.has(nconst)) return cache.get(nconst) ?? null;

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/find/${nconst}?external_source=imdb_id&api_key=${TMDB_KEY}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { person_results?: { profile_path: string | null }[] };
    const path = data.person_results?.[0]?.profile_path;
    const url = path ? IMAGE_BASE + path : null;
    cache.set(nconst, url);
    return url;
  } catch {
    return null; // a missing photo should never break the page
  }
}