import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Tab, Tabs } from "react-bootstrap";
import AdvancedSearch from "../components/Search/AdvancedSearch.tsx";
import MatchSelect from "../components/Search/MatchSelect.tsx";
import TitleResults from "../components/Search/TitleResults.tsx";
import PersonResults from "../components/Search/PersonResults.tsx";
import {
  ADVANCED_PARAMS,
  PERSON_FIELDS,
  TITLE_FIELDS,
  personSearch,
  readFields,
  readMatch,
  readTab,
  titleSearch,
} from "../helpers/search-url.ts";
import RelatedWords from "../components/Search/RelatedWords.tsx";

/** Every advanced field set to undefined, so update() removes them all. */
const NO_ADVANCED = Object.fromEntries(
  ADVANCED_PARAMS.map((name) => [name, undefined] as const),
);

/** Search results for titles and people, one tab at a time. Everything is kept in the url. */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim() ?? "";
  const tab = readTab(searchParams);
  const match = readMatch(searchParams);

  // The same object until the url changes. A new object on every render would make the
  // results' effect run again, and the API would log the search in the history twice.
  const titles = useMemo(() => titleSearch(searchParams), [searchParams]);
  const people = useMemo(() => personSearch(searchParams), [searchParams]);

  // What each advanced form shows: the fields in the url.
  const titleValues = readFields(searchParams, TITLE_FIELDS);
  const personValues = readFields(searchParams, PERSON_FIELDS);

  // The search on the open tab, or null when there is none yet.
  const current = tab === "people" ? people : titles;
  const heading =
    q !== ""
      ? `Search results for “${q}”`
      : current !== null
        ? "Advanced search results"
        : "Search";

  /** Changes url parameters. undefined removes one. A changed list starts on page 1 again. */
  function update(changes: Record<string, string | undefined>) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [name, value] of Object.entries(changes)) {
        if (value === undefined) next.delete(name);
        else next.set(name, value);
      }
      next.delete("page");
      return next;
    });
  }

  function changeTab(key: string | null) {
    // Titles is the default, so it is left out of the url.
    // The advanced fields belong to one tab, so they go.
    update({ tab: key === "people" ? "people" : undefined, ...NO_ADVANCED });
  }

  /** An advanced search replaces the q search: the API can't do both at once. */
  function advancedSearch(values: Record<string, string>) {
    update({ q: undefined, match: undefined, ...NO_ADVANCED, ...values });
  }

  return (
    <>
      <h1 className="mb-4">{heading}</h1>

      {current === null && (
        <p className="text-secondary mb-3">
          Use the search field at the top, or Advanced search below to search
          one field at a time.
        </p>
      )}

      <Tabs
        id="search-tabs"
        activeKey={tab}
        onSelect={changeTab}
        mountOnEnter
        unmountOnExit
        transition={false}
        className="mb-3"
      >
        <Tab eventKey="titles" title="Titles">
          <AdvancedSearch
            key={JSON.stringify([q, titleValues])}
            fields={TITLE_FIELDS}
            values={titleValues}
            defaultOpen={q === ""}
            onSearch={advancedSearch}
          />
          {q !== "" && (
            <MatchSelect value={match} onChange={(m) => update({ match: m })} />
          )}
          {q !== "" && <RelatedWords q={q} />}
          {titles !== null && <TitleResults search={titles} />}
        </Tab>
        <Tab eventKey="people" title="People">
          <AdvancedSearch
            key={JSON.stringify([q, personValues])}
            fields={PERSON_FIELDS}
            values={personValues}
            defaultOpen={q === ""}
            onSearch={advancedSearch}
          />
          {q !== "" && <RelatedWords q={q} tab="people" />}
          {people !== null && <PersonResults search={people} />}
        </Tab>
      </Tabs>
    </>
  );
}
