import { useCallback, useState } from "react";
import { Link } from "react-router";
import type { BookmarkList } from "../../../../../sp2-backend/src/dto/types.ts";
import RecommendationSection from "../../components/RecommendationList.tsx";
import { ErrorState, Loading } from "../../components/States.tsx";
import { useAuth } from "../../helpers/auth-context.tsx";
import { errorText } from "../../helpers/errors.ts";
import { idFromUrl } from "../../helpers/ids.ts";
import { useLinkedPage } from "../../hooks/useLinkedPage.ts";
import { getPersonBookmarks, getTitleBookmarks, removePersonBookmark, removeTitleBookmark, updateTitleBookmark } from "../../services/bookmarks.ts";

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

interface SectionProps {
  userId: string;
  refresh: number;
  onChange: () => void; // makes every section load again
}

function TitleBookmarks({userId, refresh, onChange, list, heading, }: SectionProps & { list: BookmarkList; heading: string }) {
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
    <section className="card h-100">
      <div className="card-header section-title">{heading}</div>
      {(error ?? actionError) && (
        <div className="p-3 pb-0"><ErrorState message={(error ?? actionError)!} /></div>
      )}
      {!page && !error && <div className="p-3"><Loading label="Loading…" /></div>}
      {page?.items.length === 0 && <p className="text-secondary p-3 mb-0">Nothing here yet.</p>}
      <ul className="list-group list-group-flush">
        {page?.items.map((b) => {
          const tconst = idFromUrl(b.title.url);
          return (
            <li key={b.url} className="list-group-item d-flex justify-content-between align-items-center gap-2">
              <div>
                <Link to={`/titles/${tconst}`} className="text-decoration-none">{b.title.title}</Link>
                <div className="small text-secondary">Added {shortDate(b.createdAt)}</div>
              </div>
              <div className="d-flex gap-2 flex-shrink-0">
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => run(() => updateTitleBookmark(userId, tconst, { list: other }))}
                >
                  {other === "watched" ? "Mark as watched" : "Move to watch later"}
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => run(() => removeTitleBookmark(userId, tconst))}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="card-footer d-flex justify-content-between">
        <button className="btn btn-sm btn-outline-secondary" onClick={goPrev} disabled={!page?.prev}>Previous</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={!page?.next}>Next</button>
      </div>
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
    <section className="card">
      <div className="card-header section-title">Cast and crew followed</div>
      {(error ?? actionError) && (
        <div className="p-3 pb-0"><ErrorState message={(error ?? actionError)!} /></div>
      )}
      {!page && !error && <div className="p-3"><Loading label="Loading…" /></div>}
      {page?.items.length === 0 && <p className="text-secondary p-3 mb-0">Nobody here yet.</p>}
      <ul className="list-group list-group-flush">
        {page?.items.map((b) => {
          const nconst = idFromUrl(b.person.url);
          return (
            <li key={b.url} className="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <Link to={`/persons/${nconst}`} className="text-decoration-none">{b.person.name}</Link>
                <div className="small text-secondary">Added {shortDate(b.createdAt)}</div>
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={() => remove(nconst)}>Remove</button>
            </li>
          );
        })}
      </ul>
      <div className="card-footer d-flex justify-content-between">
        <button className="btn btn-sm btn-outline-secondary" onClick={goPrev} disabled={!page?.prev}>Previous</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={!page?.next}>Next</button>
      </div>
    </section>
  );
}

export default function BookmarksPage() {
  const { session } = useAuth();
  const userId = session!.userId;
  const [refresh, setRefresh] = useState(0);

  const props = { userId, refresh, onChange: () => setRefresh((n) => n + 1) };

  return (
    <div className="mx-auto" style={{ maxWidth: 1040 }}>
      <p className="eyebrow mb-1">Your library</p>
      <h1 className="h2 mb-4">Bookmarks</h1>

      <div className="row g-4 mb-4">
        <div className="col-lg-6"><TitleBookmarks {...props} list="watchlist" heading="Watch later" /></div>
        <div className="col-lg-6"><TitleBookmarks {...props} list="watched" heading="Already watched" /></div>
      </div>

      <div className="mb-4"><PersonBookmarks {...props} /></div>

      <RecommendationSection userId={userId} basis="bookmarks" />
    </div>
  );
}