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
import { errorText } from "../../helpers/errors.ts";
import { ErrorState, Loading } from "../../components/States.tsx";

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
  const shownError = error ?? actionError;
  // While a change is saved: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  const other: BookmarkList = list === "watchlist" ? "watched" : "watchlist";

  async function run(action: () => Promise<unknown>) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
      if (page?.items.length === 1 && page.prev) goPrev(); // the last item on this page is gone
      onChange();
    } catch (err) {
      setActionError(errorText(err, "Could not update the bookmark."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card h-100">
      <div className="card-header section-title">{heading}</div>
      {shownError && <ErrorState message={shownError} className="m-3 mb-0 py-2" />}
      {!page && !error && <div className="px-3 py-1"><Loading /></div>}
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
                <button className="btn btn-sm btn-outline-secondary" disabled={busy}
                  onClick={() => run(() => updateTitleBookmark(userId, tconst, { list: other }))}>
                  {other === "watched" ? "Mark as watched" : "Move to watch later"}
                </button>
                <button className="btn btn-sm btn-outline-danger" disabled={busy}
                  onClick={() => run(() => removeTitleBookmark(userId, tconst))}>Remove</button>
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
  const shownError = error ?? actionError;
  // While a remove runs: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);

  async function remove(nconst: string) {
    setActionError(null);
    setBusy(true);
    try {
      await removePersonBookmark(userId, nconst);
      if (page?.items.length === 1 && page.prev) goPrev();
      onChange();
    } catch (err) {
      setActionError(errorText(err, "Could not remove the bookmark."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="card-header section-title">Cast and crew followed</div>
      {shownError && <ErrorState message={shownError} className="m-3 mb-0 py-2" />}
      {!page && !error && <div className="px-3 py-1"><Loading /></div>}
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
              <button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => remove(nconst)}>Remove</button>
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
    <div className="mx-auto" style={{ maxWidth: 1040 }}>
      <p className="eyebrow mb-1">Your library</p>
      <h1 className="h2 mb-4">Bookmarks</h1>

      <div className="row g-4 mb-4">
        <div className="col-lg-6"><TitleBookmarks {...props} list="watchlist" heading="Watch later" /></div>
        <div className="col-lg-6"><TitleBookmarks {...props} list="watched" heading="Already watched" /></div>
      </div>

      <div className="mb-4"><PersonBookmarks {...props} /></div>

      {recs.length > 0 && (
        <section>
          <h2 className="section-title mb-3">Recommendations</h2>
          <div className="card-row">
            {recs.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
        </section>
      )}
    </div>
  );
}