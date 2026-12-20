import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { KeywordDto } from "../../../../../sp2-backend/src/dto/types.ts";
import { searchKeywords } from "../../services/extra.ts";

/** Words that often appear in titles matching q. Clicking one adds it to the search. */
export default function RelatedWords({ q }: { q: string }) {
    const [words, setWords] = useState<KeywordDto[] | null>(null);
    const IGNORED = new Set(["self", "himself", "herself", "themselves", "narrator", "host", "unknown", "uncredited"]);

    useEffect(() => {
        setWords(null);
        let ignore = false;
        searchKeywords(q, 12)
            .then((p) => { if (!ignore) setWords(p.items); })
            .catch(() => { if (!ignore) setWords([]); }); // extra: the page works without it
        return () => { ignore = true; };
    }, [q]);

    if (!words || words.length === 0) return null;
    
    const shown = words.filter((w) => !IGNORED.has(w.word));

    const max = words[0].frequency; // the list is sorted by frequency
    return (
        <section className="mb-4" aria-label="Related words">
            <h2 className="section-title mb-2">Related words</h2>
            <div className="d-flex flex-wrap gap-2 align-items-baseline">
                {shown.map((w) => (
                    <Link
                        key={w.word}
                        to={`/search?q=${encodeURIComponent(w.word)}`}
                        className="badge text-bg-secondary fw-normal text-decoration-none"
                        style={{ fontSize: `${0.85 + (w.frequency / max) * 0.6}rem` }}
                        title={`In ${w.frequency} matching titles`}
                    >
                        {w.word}
                    </Link>
                ))}
            </div>
        </section>
    );
}