import { useEffect, useState } from "react";
import type { Page } from "../../../../sp2-backend/src/dto/types.ts";
import { errorText } from "../helpers/errors.ts";

/** One page of a list at a time, moved with the page's own next and prev urls. */
export function useLinkedPage<T>(load: (url?: string) => Promise<Page<T>>, refresh: number) {
  const [url, setUrl] = useState<string | undefined>(undefined); // undefined = the first page
  const [page, setPage] = useState<Page<T> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    load(url)
      .then((p) => { if (!ignore) { setPage(p); setError(null); } })
      .catch((err) => {
        if (!ignore) setError(errorText(err, "Could not load the list."));
      });
    return () => { ignore = true; };
  }, [load, url, refresh]);

  return {
    page,
    error,
    goNext: () => page?.next && setUrl(page.next),
    goPrev: () => page?.prev && setUrl(page.prev),
  };
}