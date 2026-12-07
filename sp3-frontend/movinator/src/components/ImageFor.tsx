import { useEffect, useState } from "react";
import { getPersonPhoto } from "../services/persons.ts";

const PLACEHOLDER =
  "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png";

/**
 * A person's photo. The API looks it up at TMDB, so the TMDB key stays on the server.
 * The API caches TMDB's answers, and tells the browser it may keep its own answer for a day.
 */
export default function ImageFor({ nconst, name }: { nconst: string; name: string }) {
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    getPersonPhoto(nconst)
      .then((photo) => {
        if (!ignore) setImage(photo.image);
      })
      .catch((err) => console.error("photo fetch failed", err));

    return () => {
      ignore = true;
    };
  }, [nconst]);

  // The placeholder shows while loading, when TMDB has no photo and when the request failed.
  return (
    <img
      src={image ?? PLACEHOLDER}
      alt={`Image of ${name}`}
      width={120}
    />
  );
}
