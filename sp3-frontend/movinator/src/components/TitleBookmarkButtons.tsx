import { useEffect, useState } from "react";
import type { BookmarkList, TitleBookmarkDto } from "../../../../sp2-backend/src/dto/types.ts";
import { useAuth } from "../helpers/auth-context.tsx";
import { useLoginRedirect } from "../hooks/useLoginRedirect.ts";
import { ApiError, idFromUrl } from "../services/api.ts";
import { addTitleBookmark, getTitleBookmark, removeTitleBookmark, updateTitleBookmark } from "../services/bookmarks.ts";
import { errorText } from "../helpers/errors.ts";

/**
 * Watchlist and watched buttons for one title. Logged-out visitors are sent to the login page.
 * The pages show it again for each title (the details page unmounts it while it loads the next
 * title, the front page gives each slide a key), so it never has to reset itself.
 */
export default function TitleBookmarkButtons({ titleUrl }: { titleUrl: string }) {
  const { session } = useAuth();
  const goLogin = useLoginRedirect();
  const tconst = idFromUrl(titleUrl);
  const userId = session?.userId;

  const [bookmark, setBookmark] = useState<TitleBookmarkDto | null>(null);
  // Until the user's bookmark is known, a click could add a title that is already in a list.
  const [loaded, setLoaded] = useState(false);
  // While a change is saved: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    getTitleBookmark(userId, tconst)
      .then((b) => { if (!ignore) setBookmark(b); })
      .catch((err) => {
        // A 404 means the title is in neither list.
        if (!ignore && !(err instanceof ApiError && err.status === 404)) {
          setError(errorText(err, "Could not load your bookmark."));
        }
      })
      .finally(() => { if (!ignore) setLoaded(true); });
    return () => { ignore = true; };
  }, [userId, tconst]);

  // After a logout on this page, the old bookmark is not the visitor's any more.
  const list = userId ? bookmark?.list : undefined;
  const disabled = busy || (userId !== undefined && !loaded);

  /** Adds the title to a list, moves it there, or removes it if it is already in that list. */
  async function toggle(target: BookmarkList) {
    if (!userId) {
      goLogin();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (list === target) {
        await removeTitleBookmark(userId, tconst);
        setBookmark(null);
      } else if (bookmark) {
        setBookmark(await updateTitleBookmark(userId, tconst, { list: target }));
      } else {
        setBookmark(await addTitleBookmark(userId, { title: titleUrl, list: target }));
      }
    } catch (err) {
      setError(errorText(err, "Could not update your bookmark."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="my-3">
      <div className="d-flex flex-wrap gap-2">
        <button className="btn btn-accent" onClick={() => toggle("watchlist")}
                aria-pressed={list === "watchlist"} disabled={disabled}>
          {list === "watchlist" ? "✓ On your watchlist" : "+ Add to watchlist"}
        </button>
        <button className="btn btn-outline-secondary" onClick={() => toggle("watched")}
                aria-pressed={list === "watched"} disabled={disabled}>
          {list === "watched" ? "✓ Watched" : "Mark as watched"}
        </button>
      </div>
      {error && <div className="alert alert-danger py-2 mt-2 mb-0" role="alert">{error}</div>}
    </div>
  );
}
