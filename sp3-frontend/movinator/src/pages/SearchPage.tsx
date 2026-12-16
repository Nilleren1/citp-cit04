import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Tab, Tabs } from "react-bootstrap";
import MatchSelect from "../components/Search/MatchSelect.tsx";
import TitleResults from "../components/Search/TitleResults.tsx";
import PersonResults from "../components/Search/PersonResults.tsx";

import {
  personSearch,
  readMatch,
  readTab,
  titleSearch,
} from "../helpers/search-url.ts";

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
    update({ tab: key === "people" ? "people" : undefined });
  }

  if (q === "") {
    return (
      <>
        <h1>Search</h1>
        <p className="text-secondary">
          Type something in the search field to search titles and people.
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-4">Search results for “{q}”</h1>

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
          <MatchSelect value={match} onChange={(m) => update({ match: m })} />
          {titles !== null && <TitleResults search={titles} />}
        </Tab>
        <Tab eventKey="people" title="People">
          {people !== null && <PersonResults search={people} />}
        </Tab>
      </Tabs>
    </>
  );
}
