import { useEffect, useState } from "react";
import type { PersonWordDto } from "../../../../sp2-backend/src/dto/types.ts";
import { getPersonWords } from "../services/persons.ts";

export default function PersonKeywords({ nconst }: { nconst: string }) {
  const [words, setWords] = useState<PersonWordDto[] | null>(null);

  // No reset to null here: the details page shows a spinner while it loads another person,
  // which unmounts this, so it always starts empty.
  useEffect(() => {
    let ignore = false;
    getPersonWords(nconst)
      .then((p) => { if (!ignore) setWords(p.items); })
      .catch(() => { if (!ignore) setWords([]); }); // keywords are extra: the page works without them
    return () => { ignore = true; };
  }, [nconst]);

  if (!words || words.length === 0) return null;

  return (
    <section className="details-section">
      <h2>Keywords</h2>
      <div className="d-flex flex-wrap gap-2">
        {words.map((w) => (
          <span key={w.word} className="badge text-bg-secondary fw-normal" title={`Appears ${w.frequency} times`}>
            {w.word}
          </span>
        ))}
      </div>
    </section>
  );
}