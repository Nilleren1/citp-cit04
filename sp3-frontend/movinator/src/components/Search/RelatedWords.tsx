import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { KeywordDto } from "../../../../../sp2-backend/src/dto/types.ts";
import { searchKeywords } from "../../services/extra.ts";
import { Loading } from "../States.tsx";

// Credit words that appear in almost every search and say nothing about the titles.
const IGNORED = new Set([
  "self", "himself", "herself", "themselves", "narrator", "host", "unknown", "uncredited",
  "film", "movie", "story", "new", "one", "two", "episode",
]);

/** Words that often appear in titles matching q. Clicking one searches for that word. */
export default function RelatedWords({ q, tab }: { q: string; tab?: "people" }) {
  const [words, setWords] = useState<KeywordDto[] | null>(null);

  useEffect(() => {
    setWords(null);
    let ignore = false;
    searchKeywords(q, 20)
      .then((p) => { if (!ignore) setWords(p.items.filter((w) => !IGNORED.has(w.word)).slice(0, 12)); })
      .catch(() => { if (!ignore) setWords([]); }); // extra: the page works without it
    return () => { ignore = true; };
  }, [q]);

  if (words !== null && words.length === 0) return null;

  const max = words?.[0]?.frequency ?? 1; // the list is sorted by frequency

  return (
    <section className="mb-4" aria-label="Related words">
      <h2 className="section-title mb-2">Related words</h2>
      {words === null ? (
        <Loading label="Finding related words…" />
      ) : (
        <div className="d-flex flex-wrap gap-2 align-items-baseline">
          {words.map((w) => (
            <Link
              key={w.word}
              to={`/search?q=${encodeURIComponent(w.word)}${tab ? `&tab=${tab}` : ""}`}
              className="badge text-bg-secondary fw-normal text-decoration-none"
              style={{ fontSize: `${0.85 + (w.frequency / max) * 0.6}rem` }}
              title={`In ${w.frequency} matching titles`}
            >
              {w.word}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}