import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Page, SearchEntryDto } from "../../../../../sp2-backend/src/dto/types.ts";
import { Pagination } from "../../components/Pagination/Pagination.tsx";
import { useAuth } from "../../helpers/auth-context.tsx";
import { usePaging } from "../../hooks/usePaging.ts";
import { dayLabel } from "../../helpers/format.tsx";
import { idFromUrl } from "../../helpers/ids.ts";
import { clearSearchHistory, deleteHistoryEntry, getSearchHistory } from "../../services/search_history.ts";
import { errorText } from "../../helpers/errors.ts";
import { ErrorState, Loading } from "../../components/States.tsx";
import ConfirmDialog from "../../components/ConfirmDialog.tsx";

export default function HistoryPage() {
  const { session } = useAuth();
  const userId = session!.userId; // this page is only reachable through RequireAuth
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();

  const [page, setPageData] = useState<Page<SearchEntryDto> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0); // bumped after a delete to fetch again
  // While a delete runs: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  // Whether the "Clear your search history?" dialog is open.
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    let ignore = false;
    getSearchHistory(userId, perPage, offset)
      .then((p) => { if (!ignore) { setPageData(p); setError(null); } })
      .catch((err) => {
        if (!ignore) setError(errorText(err, "Could not load your search history."));
      });
    return () => { ignore = true; };
  }, [userId, perPage, offset, reload]);

  async function handleDelete(entry: SearchEntryDto) {
    setBusy(true);
    try {
      await deleteHistoryEntry(userId, idFromUrl(entry.url));
      // If that was the only entry on the page, go back one page.
      if (page?.items.length === 1 && currentPage > 1) setPage(currentPage - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not delete the entry."));
    } finally {
      setBusy(false);
    }
  }

  async function handleClear() {
    setBusy(true);
    try {
      await clearSearchHistory(userId);
      setPage(1);
      setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not clear the history."));
    } finally {
      setBusy(false);
    }
  }

  // Group the entries by day, keeping the newest-first order.
  const groups: { label: string; entries: SearchEntryDto[] }[] = [];
  for (const entry of page?.items ?? []) {
    const label = dayLabel(entry.createdAt);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.entries.push(entry);
    else groups.push({ label, entries: [entry] });
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <p className="eyebrow mb-1">Your library</p>
      <div className="d-flex justify-content-between align-items-end mb-1">
        <h1 className="h2 mb-0">Search history</h1>
        {page && <small className="text-secondary">{page.items.length} on this page</small>}
      </div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <small className="text-secondary">History is only visible to you</small>
        <button
          className="btn btn-outline-danger btn-sm"
          onClick={() => setConfirmClear(true)}
          disabled={busy || !page || page.items.length === 0}
        >
          Clear all history
        </button>
      </div>

      {error && <ErrorState message={error} />}
      {!page && !error && <Loading label="Loading your history…" />}
      {page && page.items.length === 0 && <p className="text-secondary">No searches yet.</p>}

      {groups.map((group) => (
        <section key={group.label} className="card mb-3">
          <div className="card-header text-uppercase small text-secondary">{group.label}</div>
          <ul className="list-group list-group-flush">
            {group.entries.map((entry) => (
              <li key={entry.url} className="list-group-item d-flex align-items-center gap-3">
                <Link
                  to={`/search?q=${encodeURIComponent(entry.query)}`}
                  className="flex-grow-1 text-decoration-none text-body"
                >
                  {entry.query}
                </Link>
                <time className="text-secondary small" dateTime={entry.createdAt}>
                  {new Date(entry.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </time>
                <button
                  className="btn btn-sm btn-link text-secondary p-0"
                  onClick={() => handleDelete(entry)}
                  disabled={busy}
                  aria-label={`Remove "${entry.query}" from history`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Pagination
        currentPage={currentPage}
        perPage={perPage}
        hasNext={page?.next != null}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />

      <ConfirmDialog
        show={confirmClear}
        title="Clear your search history?"
        confirmLabel="Clear history"
        onConfirm={handleClear}
        onClose={() => setConfirmClear(false)}
      >
        Every search you have made will be deleted, not only the ones on this page. This cannot be undone.
      </ConfirmDialog>
    </div>
  );
}