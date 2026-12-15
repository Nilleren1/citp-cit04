import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import type { BookmarkList, TitleSummaryDto } from "../../../../../sp2-backend/src/dto/types.ts";
import TitleCard from "../../components/TitleCard.tsx";
import { useAuth } from "../../helpers/auth-context.tsx";
import { useLinkedPage } from "../../hooks/useLinkedPage.ts";
import { idFromUrl } from "../../helpers/ids.ts";
import {
  getPersonBookmarks, getTitleBookmarks, removePersonBookmark, removeTitleBookmark, updateTitleBookmark,
} from "../../services/bookmarks.ts";
import { getRecommendations } from "../../services/users.ts";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

interface SectionProps {
  userId: string;
  refresh: number;
  onChange: () => void; // makes every section load again
}

function TitleBookmarks({ userId, refresh, onChange, list, heading }: SectionProps & { list: BookmarkList; heading: string }) {
  const load = useCallback((url?: string) => getTitleBookmarks(userId, list, 5, url), [userId, list]);
  const { page, error, goNext, goPrev } = useLinkedPage(load, refresh);
  const [actionError, setActionError] = useState<string | null>(null);
  const other: BookmarkList = list === "watchlist" ? "watched" : "watchlist";

  async function run(action: () => Promise<unknown>) {
    setActionError(null);
    try {
      await action();
      if (page?.items.length === 1 && page.prev) goPrev(); // the last item on this page is gone
      onChange();
    } catch (err) {
      setActionError(errorText(err, "Could not update the bookmark."));
    }
  }

  return (
    <section>
      <h2>{heading}</h2>
      {(error ?? actionError) && <p role="alert">{error ?? actionError}</p>}
      {!page && !error && <p role="status">Loading…</p>}
      {page?.items.length === 0 && <p>Nothing here yet.</p>}
      <ul>
        {page?.items.map((b) => {
          const tconst = idFromUrl(b.title.url);
          return (
            <li key={b.url}>
              <Link to={`/titles/${tconst}`}>{b.title.title}</Link>{" "}
              <small>Added {shortDate(b.createdAt)}</small>{" "}
              <button onClick={() => run(() => updateTitleBookmark(userId, tconst, { list: other }))}>
                {other === "watched" ? "Mark as watched" : "Move to watch later"}
              </button>{" "}
              <button onClick={() => run(() => removeTitleBookmark(userId, tconst))}>Remove</button>
            </li>
          );
        })}
      </ul>
      <button onClick={goPrev} disabled={!page?.prev}>Previous</button>
      <button onClick={goNext} disabled={!page?.next}>Next</button>
    </section>
  );
}

function PersonBookmarks({ userId, refresh, onChange }: SectionProps) {
  const load = useCallback((url?: string) => getPersonBookmarks(userId, 5, url), [userId]);
  const { page, error, goNext, goPrev } = useLinkedPage(load, refresh);
  const [actionError, setActionError] = useState<string | null>(null);

  async function remove(nconst: string) {
    setActionError(null);
    try {
      await removePersonBookmark(userId, nconst);
      if (page?.items.length === 1 && page.prev) goPrev();
      onChange();
    } catch (err) {
      setActionError(errorText(err, "Could not remove the bookmark."));
    }
  }

  return (
    <section>
      <h2>Cast and crew followed</h2>
      {(error ?? actionError) && <p role="alert">{error ?? actionError}</p>}
      {!page && !error && <p role="status">Loading…</p>}
      {page?.items.length === 0 && <p>Nobody here yet.</p>}
      <ul>
        {page?.items.map((b) => {
          const nconst = idFromUrl(b.person.url);
          return (
            <li key={b.url}>
              <Link to={`/persons/${nconst}`}>{b.person.name}</Link>{" "}
              <small>Added {shortDate(b.createdAt)}</small>{" "}
              <button onClick={() => remove(nconst)}>Remove</button>
            </li>
          );
        })}
      </ul>
      <button onClick={goPrev} disabled={!page?.prev}>Previous</button>
      <button onClick={goNext} disabled={!page?.next}>Next</button>
    </section>
  );
}

export default function BookmarksPage() {
  const { session } = useAuth();
  const userId = session!.userId;
  const [refresh, setRefresh] = useState(0);
  const [recs, setRecs] = useState<TitleSummaryDto[]>([]);

  // Recommendations are extra: if they fail, the page still works.
  useEffect(() => {
    let ignore = false;
    getRecommendations(userId, "bookmarks", 8)
      .then((p) => { if (!ignore) setRecs(p.items); })
      .catch(() => { if (!ignore) setRecs([]); });
    return () => { ignore = true; };
  }, [userId, refresh]);

  const props = { userId, refresh, onChange: () => setRefresh((n) => n + 1) };

  return (
    <>
      <h1>Bookmarks</h1>
      <TitleBookmarks {...props} list="watchlist" heading="Watch later" />
      <TitleBookmarks {...props} list="watched" heading="Already watched" />
      <PersonBookmarks {...props} />
      {recs.length > 0 && (
        <section>
          <h2>Recommendations</h2>
          <div className="card-row">
            {recs.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
        </section>
      )}
    </>
  );
}