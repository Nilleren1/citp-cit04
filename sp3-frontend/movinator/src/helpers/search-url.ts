import type { PersonParams } from "../services/persons.ts";
import type { TitleParams } from "../services/titles.ts";

/*
 * The search page keeps everything in its url, so reload, back and bookmarks work:
 *   /search?q=david&tab=people&match=best&page=2
 *   /search?person=nolan&character=joker        (advanced search on the titles tab)
 * These functions turn that url into what the API wants. They know nothing about React.
 */

export type SearchTab = "titles" | "people";

/** The match modes the API accepts. The default substring search sends no match at all. */
export const MATCH_MODES = ["exact", "best", "weighted"] as const;
export type MatchMode = (typeof MATCH_MODES)[number];

/** A field in the advanced search form: its url and API parameter, and its label. */
export type SearchField = { name: string; label: string };

/** Advanced search for titles: GET /titles?title=&plot=&character=&person= */
export const TITLE_FIELDS = [
  { name: "title", label: "Title" },
  { name: "plot", label: "Plot" },
  { name: "character", label: "Character" },
  { name: "person", label: "Person" },
] as const;

/** Advanced search for people: GET /persons?name=&profession=&title=&character= */
export const PERSON_FIELDS = [
  { name: "name", label: "Name" },
  { name: "profession", label: "Profession" },
  { name: "title", label: "Title they worked on" },
  { name: "character", label: "Character they played" },
] as const;

/** Every advanced search parameter of both tabs, so they can all be cleared at once. */
export const ADVANCED_PARAMS = [...TITLE_FIELDS, ...PERSON_FIELDS].map(
  (f) => f.name,
);

/** What a search sends to the API. The results component adds limit and offset. */
export type TitleSearch = Omit<TitleParams, "limit" | "offset">;
export type PersonSearch = Omit<PersonParams, "limit" | "offset">;

/** The tab in the url. Titles when it's missing or anything else. */
export function readTab(params: URLSearchParams): SearchTab {
  return params.get("tab") === "people" ? "people" : "titles";
}

/** The match mode in the url, or undefined for the default substring search (also for junk). */
export function readMatch(params: URLSearchParams): MatchMode | undefined {
  const value = params.get("match");
  return MATCH_MODES.find((mode) => mode === value);
}

/** The text of each field that has some in the url. Empty fields are left out. */
export function readFields<Name extends string>(
  params: URLSearchParams,
  fields: readonly { name: Name }[],
): Partial<Record<Name, string>> {
  const values: Partial<Record<Name, string>> = {};
  for (const { name } of fields) {
    const value = params.get(name)?.trim();
    if (value) values[name] = value;
  }
  return values;
}

/** What to send to GET /titles: a q search, an advanced search, or null when there is no search. */
export function titleSearch(params: URLSearchParams): TitleSearch | null {
  const q = params.get("q")?.trim();
  if (q) return { q, match: readMatch(params) };
  const fields = readFields(params, TITLE_FIELDS);
  return Object.keys(fields).length > 0 ? fields : null;
}

/** What to send to GET /persons: a q search, an advanced search, or null when there is no search. */
export function personSearch(params: URLSearchParams): PersonSearch | null {
  const q = params.get("q")?.trim();
  if (q) return { q };
  const fields = readFields(params, PERSON_FIELDS);
  return Object.keys(fields).length > 0 ? fields : null;
}
