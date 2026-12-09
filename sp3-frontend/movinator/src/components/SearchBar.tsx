import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

/** The search field in the menu. Searching opens /search?q=… without reloading the page. */
export default function SearchBar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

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
