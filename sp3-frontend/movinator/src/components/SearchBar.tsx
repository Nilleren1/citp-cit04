import { useId, useState, type KeyboardEvent, type SubmitEvent } from "react";
import { useMatch, useNavigate, useSearchParams } from "react-router";
import { Button, Form, InputGroup } from "react-bootstrap";
import SearchSuggestions, {
  type Suggestion,
  type SuggestionGroup,
} from "./SearchSuggestions.tsx";
import { useAuth } from "../helpers/auth-context.tsx";
import { idFromUrl } from "../helpers/ids.ts";
import { ADVANCED_PARAMS } from "../helpers/search-url.ts";
import { useSuggestions } from "../hooks/useSuggestions.ts";
import { addHistoryEntry } from "../services/search_history.ts";
import {
  getPersonSuggestions,
  getTitleSuggestions,
} from "../services/suggestions.ts";

/**
 * The search field in the menu. Searching opens /search?q=… without reloading the page.
 * While the user types, titles and people are suggested in a list under it (an ARIA combobox):
 * ↑/↓ highlight one, Enter or a click opens its page, Escape closes the list.
 */
export default function SearchBar() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [searchParams] = useSearchParams();
  // What the url searched for: only /search has a search, every other page has none.
  const onSearchPage = useMatch("/search") !== null;
  const urlQuery = onSearchPage ? (searchParams.get("q") ?? "") : "";
  // A unique id for the list, which the field points at with aria-controls.
  const listId = `${useId()}-suggestions`;

  const [query, setQuery] = useState(urlQuery);
  const [focused, setFocused] = useState(false);
  // Set by Escape and by a search; typing clears it again.
  const [dismissed, setDismissed] = useState(false);
  // The option highlighted with the arrow keys, by id rather than position,
  // so it stays on the same option when the people arrive after the titles.
  const [activeId, setActiveId] = useState<string | null>(null);

  // When the url changes (a typed url, back and forward, another page), the field follows it.
  // Done while rendering instead of in an effect, so the old text is never shown first.
  const [shownUrlQuery, setShownUrlQuery] = useState(urlQuery);
  if (urlQuery !== shownUrlQuery) {
    setShownUrlQuery(urlQuery);
    setQuery(urlQuery);
    // The url changed the text, not the user, so it gets no suggestions.
    setDismissed(true);
  }

  // Suggestions only while the user is typing in the field; "" asks for none.
  const typing = focused && !dismissed ? query : "";
  const titles = useSuggestions(typing, getTitleSuggestions);
  // People from 3 characters: the person search is slow for 2 (about 2 s for "ke").
  const people = useSuggestions(typing, getPersonSuggestions, 3);

  const groups: SuggestionGroup[] = [
    {
      name: "Titles",
      options: titles.map((title) => ({
        id: idFromUrl(title.url),
        label: title.title,
        detail: `${title.startYear ?? "Unknown year"} · ${title.type}`,
        to: `/titles/${idFromUrl(title.url)}`,
      })),
    },
    {
      name: "People",
      options: people.map((person) => ({
        id: idFromUrl(person.url),
        label: person.name,
        detail: person.professions.slice(0, 2).join(", "),
        to: `/persons/${idFromUrl(person.url)}`,
      })),
    },
  ].filter((group) => group.options.length > 0);

  // All options in one list, in the order they are shown, for the arrow keys.
  const options = groups.flatMap((group) => group.options);
  const open = options.length > 0;
  // -1 when nothing is highlighted, also when the highlighted option is no longer in the list.
  const activeIndex = options.findIndex((option) => option.id === activeId);

  /** Opens the page of a suggestion, and empties the field for the next search. */
  function pick(suggestion: Suggestion) {
    // Picking a suggestion runs no search, so the API doesn't save it: save its name here.
    // Not awaited: the page opens straight away, and a failed save isn't worth an error message.
    if (session) {
      addHistoryEntry(session.userId, suggestion.label).catch(() => {});
    }
    setQuery("");
    setActiveId(null);
    navigate(suggestion.to);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!open) {
        // ↑/↓ opens a list that Escape closed.
        if (dismissed && query.trim() !== "") {
          event.preventDefault();
          setDismissed(false);
        }
        return;
      }
      // Otherwise the arrow keys would move the text cursor to the start or the end.
      event.preventDefault();
      const last = options.length - 1;
      // Past either end it wraps around. With nothing highlighted (-1),
      // ↓ goes to the first option and ↑ to the last.
      let next: number;
      if (event.key === "ArrowDown") {
        next = activeIndex === last ? 0 : activeIndex + 1;
      } else {
        next = activeIndex <= 0 ? last : activeIndex - 1;
      }
      setActiveId(options[next].id);
    } else if (event.key === "Enter" && activeIndex !== -1) {
      // Opens the highlighted suggestion instead of sending the form.
      event.preventDefault();
      pick(options[activeIndex]);
    } else if (event.key === "Escape" && open) {
      // Only closes the list. Without preventDefault, the browser would also empty the field.
      event.preventDefault();
      setDismissed(true);
      setActiveId(null);
    }
  }

  function search(event: SubmitEvent<HTMLFormElement>) {
    // The browser would otherwise send the form itself and reload the whole page.
    event.preventDefault();
    const q = query.trim();
    if (q === "") return;
    setDismissed(true);
    setActiveId(null);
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
      // position-relative: the suggestions are placed right under the form.
      className="position-relative flex-grow-1 mx-lg-3 my-2 my-lg-0"
    >
      <InputGroup>
        <Form.Control
          type="search"
          role="combobox"
          aria-label="Search titles and people"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            activeIndex !== -1
              ? `${listId}-${options[activeIndex].id}`
              : undefined
          }
          // The browser's own list of earlier inputs would cover the suggestions.
          autoComplete="off"
          placeholder="Search titles and people…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setDismissed(false);
            setActiveId(null);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setActiveId(null);
          }}
        />
        <Button type="submit" variant="outline-secondary">
          Search
        </Button>
      </InputGroup>

      <SearchSuggestions
        id={listId}
        open={open}
        groups={groups}
        activeId={activeId}
        onPick={pick}
      />

      {/* Read out by screen readers when it changes, so they know a list appeared. */}
      <div role="status" className="visually-hidden">
        {open
          ? `${options.length} suggestions. Use the up and down arrows to choose one.`
          : ""}
      </div>
    </Form>
  );
}
