import { useEffect, useState } from "react";
import { useAuth } from "../helpers/auth-context.tsx";
import { useLoginRedirect } from "../hooks/useLoginRedirect.ts";
import { ApiError, idFromUrl } from "../services/api.ts";
import { addPersonBookmark, getPersonBookmark, removePersonBookmark } from "../services/bookmarks.ts";
import { errorText } from "../helpers/errors.ts";

/**
 * Follow button for one person. Logged-out visitors are sent to the login page.
 * The details page unmounts it while it loads the next person, so it never has to reset itself.
 */
export default function PersonFollowButton({ personUrl }: { personUrl: string }) {
  const { session } = useAuth();
  const goLogin = useLoginRedirect();
  const nconst = idFromUrl(personUrl);
  const userId = session?.userId;

  const [following, setFollowing] = useState(false);
  // Until it is known whether the user follows the person, a click could follow them twice.
  const [loaded, setLoaded] = useState(false);
  // While a change is saved: the button is off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    getPersonBookmark(userId, nconst)
      .then(() => { if (!ignore) setFollowing(true); })
      .catch((err) => {
        // A 404 means the user does not follow the person.
        if (!ignore && !(err instanceof ApiError && err.status === 404)) {
          setError(errorText(err, "Could not load your bookmark."));
        }
      })
      .finally(() => { if (!ignore) setLoaded(true); });
    return () => { ignore = true; };
  }, [userId, nconst]);

  // After a logout on this page, the old answer is not the visitor's any more.
  const isFollowing = userId !== undefined && following;

  async function toggle() {
    if (!userId) {
      goLogin();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (isFollowing) await removePersonBookmark(userId, nconst);
      else await addPersonBookmark(userId, { person: personUrl });
      setFollowing(!isFollowing);
    } catch (err) {
      setError(errorText(err, "Could not update your bookmark."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="my-3">
      <button className={`btn ${isFollowing ? "btn-outline-secondary" : "btn-accent"}`}
              onClick={toggle} aria-pressed={isFollowing}
              disabled={busy || (userId !== undefined && !loaded)}>
        {isFollowing ? "✓ Following" : "+ Follow"}
      </button>
      {error && <div className="alert alert-danger py-2 mt-2 mb-0" role="alert">{error}</div>}
    </div>
  );
}
