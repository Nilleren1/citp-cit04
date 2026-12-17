import { useEffect, useState } from "react";
import { useAuth } from "../helpers/auth-context.tsx";
import { useLoginRedirect } from "../hooks/useLoginRedirect.ts";
import { ApiError, idFromUrl } from "../services/api.ts";
import { addPersonBookmark, getPersonBookmark, removePersonBookmark } from "../services/bookmarks.ts";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export default function PersonFollowButton({ personUrl }: { personUrl: string }) {
  const { session } = useAuth();
  const goLogin = useLoginRedirect();
  const nconst = idFromUrl(personUrl);
  const userId = session?.userId;

  const [following, setFollowing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFollowing(false);
    setError(null);
    if (!userId) return;
    let ignore = false;
    getPersonBookmark(userId, nconst)
      .then(() => { if (!ignore) setFollowing(true); })
      .catch((err) => {
        if (!ignore && !(err instanceof ApiError && err.status === 404)) {
          setError(errorText(err, "Could not load your bookmark."));
        }
      });
    return () => { ignore = true; };
  }, [userId, nconst]);

  async function toggle() {
    if (!userId) {
      goLogin();
      return;
    }
    setError(null);
    try {
      if (following) await removePersonBookmark(userId, nconst);
      else await addPersonBookmark(userId, { person: personUrl });
      setFollowing(!following);
    } catch (err) {
      setError(errorText(err, "Could not update your bookmark."));
    }
  }

  return (
    <div className="my-3">
      <button className={`btn ${following ? "btn-outline-secondary" : "btn-accent"}`}
              onClick={toggle} aria-pressed={following}>
        {following ? "✓ Following" : "+ Follow"}
      </button>
      {error && <div className="alert alert-danger py-2 mt-2 mb-0" role="alert">{error}</div>}
    </div>
  );
}