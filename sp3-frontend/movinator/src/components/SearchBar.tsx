import { useState, type SubmitEvent } from "react";
import { useMatch, useNavigate, useSearchParams } from "react-router";

/** The search field in the menu. Searching opens /search?q=… without reloading the page. */
export default function SearchBar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // What the url searched for: only /search has a search, every other page has none.
  const onSearchPage = useMatch("/search") !== null;
  const urlQuery = onSearchPage ? (searchParams.get("q") ?? "") : "";

  const [query, setQuery] = useState(urlQuery);
  // When the url changes (a typed url, back and forward, another page), the field follows it.
  // Done while rendering instead of in an effect, so the old text is never shown first.
  const [shownUrlQuery, setShownUrlQuery] = useState(urlQuery);
  if (urlQuery !== shownUrlQuery) {
    setShownUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  function search(event: SubmitEvent<HTMLFormElement>) {
    // The browser would otherwise send the form itself and reload the whole page.
    event.preventDefault();
    const q = query.trim();
    if (q === "") return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <form role="search" onSubmit={search}>
      <input
        type="search"
        aria-label="Search titles and people"
        placeholder="Search…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}
