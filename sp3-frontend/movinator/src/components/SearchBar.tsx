import { useState, type SubmitEvent } from "react";
import { useMatch, useNavigate, useSearchParams } from "react-router";
import { Button, Form, InputGroup } from "react-bootstrap";
import { ADVANCED_PARAMS } from "../helpers/search-url.ts";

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
    // On the search page, the new search keeps its settings (tab, match, page size).
    // From any other page it starts fresh.
    const params = new URLSearchParams(onSearchPage ? searchParams : undefined);
    params.set("q", q);
    // A new search starts on page 1, not on page 4 of the old one.
    params.delete("page");
    // The API can't combine q with the advanced fields, so a new search drops them.
    for (const name of ADVANCED_PARAMS) params.delete(name);
    navigate(`/search?${params}`);
  }

  return (
    <Form
      role="search"
      onSubmit={search}
      className="flex-grow-1 mx-lg-3 my-2 my-lg-0"
    >
      <InputGroup>
        <Form.Control
          type="search"
          aria-label="Search titles and people"
          placeholder="Search titles and people…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="outline-secondary">
          Search
        </Button>
      </InputGroup>
    </Form>
  );
}
