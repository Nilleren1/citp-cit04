import { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const IMAGE_BASE = "https://image.tmdb.org/t/p/";
const SIZE = "w185";
const PLACEHOLDER =
  "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png";

// Our persons come from the backend, so we know their IMDb id (nconst), not their TMDB id.
// TMDB's find looks a person up by IMDb id; person_results is empty if TMDB does not know them.
type FindResult = { person_results?: { profile_path: string | null }[] };

export default function ImageFor({ nconst, name }: { nconst: string; name: string }) {
  const [path, setPath] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    fetch(
      `https://api.themoviedb.org/3/find/${nconst}?external_source=imdb_id&api_key=${API_KEY}`,
    )
      .then((res) => res.json())
      .then((data: FindResult) => {
        if (!ignore) {
          setPath(data.person_results?.[0]?.profile_path ?? null);
        }
      })
      .catch((err) => console.error("image fetch failed", err));

    return () => {
      ignore = true;
    };
  }, [nconst]);

  // The placeholder shows while loading and when TMDB has no photo.
  return (
    <img
      src={path !== null ? IMAGE_BASE + SIZE + path : PLACEHOLDER}
      alt={`Image of ${name}`}
      width={120}
    />
  );
}
