import { useEffect, useRef, useState } from "react";

/** How long typing must pause before the API is asked. */
const DELAY_MS = 250;

/** What the hook returns while there is nothing to show. One array, so it is the same every time. */
const NONE: readonly never[] = [];

/**
 * Suggestions for the text in a search field, fetched when the user pauses typing.
 *   load       the service function to ask, e.g. getTitleSuggestions
 *   minLength  how many characters the text needs before the API is asked at all
 * Gives an empty list while the text is too short, while waiting, and when the request fails.
 */
export function useSuggestions<T>(
  text: string,
  load: (text: string) => Promise<T[]>,
  minLength = 2,
): readonly T[] {
  // "Dark" and "dark " give the same suggestions, so they are one query (and one cache entry).
  const query = text.trim().toLowerCase();
  const [result, setResult] = useState<{ query: string; items: T[] } | null>(
    null,
  );
  // Answers already fetched, so going back to an earlier text (backspace) shows them at once.
  // A ref, not state: changing the cache should not render the component again.
  const cache = useRef(new Map<string, T[]>());

  useEffect(() => {
    if (query.length < minLength) return;
    const answers = cache.current;
    // Set by the cleanup when the text changes, so a slow answer for an older text is dropped.
    let ignore = false;

    // Each keystroke runs the cleanup, which stops this timer: only a pause lets it fire.
    // A text that is already in the cache needs no pause.
    const timer = setTimeout(
      async () => {
        try {
          const items = answers.get(query) ?? (await load(query));
          answers.set(query, items);
          if (!ignore) setResult({ query, items });
        } catch {
          // Suggestions are a bonus: when they fail, the field just shows none.
        }
      },
      answers.has(query) ? 0 : DELAY_MS,
    );

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, load, minLength]);

  // Only the answer for the text in the field now, never one for an older text.
  return result?.query === query ? result.items : NONE;
}
