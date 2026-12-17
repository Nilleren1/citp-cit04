import { useEffect, useState } from "react";
import type { BookmarkList, TitleBookmarkDto } from "../../../../sp2-backend/src/dto/types.ts";
import { useAuth } from "../helpers/auth-context.tsx";
import { useLoginRedirect } from "../hooks/useLoginRedirect.ts";
import { ApiError, idFromUrl } from "../services/api.ts";
import { addTitleBookmark, getTitleBookmark, removeTitleBookmark, updateTitleBookmark } from "../services/bookmarks.ts";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/** Watchlist and watched buttons for one title. Logged-out visitors are sent to the login page. */
export default function TitleBookmarkButtons({ titleUrl }: { titleUrl: string }) {
  const { session } = useAuth();
  const goLogin = useLoginRedirect();
  const tconst = idFromUrl(titleUrl);
  const userId = session?.userId;

  const [bookmark, setBookmark] = useState<TitleBookmarkDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBookmark(null);
    setError(null);
    if (!userId) return;
    let ignore = false;
    getTitleBookmark(userId, tconst)
      .then((b) => { if (!ignore) setBookmark(b); })
      .catch((err) => {
        if (!ignore && !(err instanceof ApiError && err.status === 404)) {
          setError(errorText(err, "Could not load your bookmark."));
        }
      });
    return () => { ignore = true; };
  }, [userId, tconst]);

  /** Adds the title to a list, moves it there, or removes it if it is already in that list. */
  async function toggle(list: BookmarkList) {
    if (!userId) {
      goLogin();
      return;
    }
    setError(null);
    try {
      if (bookmark?.list === list) {
        await removeTitleBookmark(userId, tconst);
        setBookmark(null);
      } else if (bookmark) {
        setBookmark(await updateTitleBookmark(userId, tconst, { list }));
      } else {
        setBookmark(await addTitleBookmark(userId, { title: titleUrl, list }));
      }
    } catch (err) {
      setError(errorText(err, "Could not update your bookmark."));
    }
  }

  return (
    <div className="my-3">
      <div className="d-flex flex-wrap gap-2">
        <button className="btn btn-accent" onClick={() => toggle("watchlist")}
                aria-pressed={bookmark?.list === "watchlist"}>
          {bookmark?.list === "watchlist" ? "✓ On your watchlist" : "+ Add to watchlist"}
        </button>
        <button className="btn btn-outline-secondary" onClick={() => toggle("watched")}
                aria-pressed={bookmark?.list === "watched"}>
          {bookmark?.list === "watched" ? "✓ Watched" : "Mark as watched"}
        </button>
      </div>
      {error && <div className="alert alert-danger py-2 mt-2 mb-0" role="alert">{error}</div>}
    </div>
  );
}