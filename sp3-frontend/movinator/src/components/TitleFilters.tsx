import { useState, type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import { FILTER_PARAMS } from "../helpers/titleFilters.ts";

// Suggestions only: any genre can be typed. Check the spelling the backend expects (e.g. "Drama" or "drama").
const GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family",
  "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"];

/** Genre, year, minimum rating and sort for a list of titles. Applying writes them into the url. */
export default function TitleFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [values, setValues] = useState({
    genre: searchParams.get("genre") ?? "",
    year: searchParams.get("year") ?? "",
    minRating: searchParams.get("minRating") ?? "",
    sort: searchParams.get("sort") ?? "",
  });
  const set = (name: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [name]: e.target.value }));

  const active = FILTER_PARAMS.some((name) => searchParams.has(name));

  function apply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev); // keeps limit and anything else
      for (const name of FILTER_PARAMS) {
        const value = values[name].trim();
        if (value) next.set(name, value);
        else next.delete(name);
      }
      next.delete("page"); // other filters mean other pages: start again at page 1
      return next;
    });
  }

  function clear() {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const name of FILTER_PARAMS) next.delete(name);
      next.delete("page");
      return next;
    });
  }

  return (
    <form className="card mb-4" onSubmit={apply}>
      <div className="card-body">
        <div className="row g-3 align-items-end">
          <div className="col-6 col-lg-3">
            <label htmlFor="f-genre" className="form-label small">Genre</label>
            <input id="f-genre" className="form-control" list="f-genres" value={values.genre}
                   onChange={set("genre")} placeholder="Any" />
            <datalist id="f-genres">{GENRES.map((g) => <option key={g} value={g} />)}</datalist>
          </div>
          <div className="col-6 col-lg-2">
            <label htmlFor="f-year" className="form-label small">Year</label>
            <input id="f-year" className="form-control" value={values.year} onChange={set("year")}
                   inputMode="numeric" pattern="\d{4}" title="A year with four digits" placeholder="Any" />
          </div>
          <div className="col-6 col-lg-2">
            <label htmlFor="f-rating" className="form-label small">Minimum rating</label>
            <input id="f-rating" type="number" className="form-control" min={1} max={10} step={0.1}
                   value={values.minRating} onChange={set("minRating")} placeholder="Any" />
          </div>
          <div className="col-6 col-lg-2">
            <label htmlFor="f-sort" className="form-label small">Sort by</label>
            <select id="f-sort" className="form-select" value={values.sort} onChange={set("sort")}>
              <option value="">Default</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
          <div className="col-12 col-lg-3 d-flex gap-2">
            <button type="submit" className="btn btn-accent">Apply</button>
            <button type="button" className="btn btn-outline-secondary" onClick={clear} disabled={!active}>
              Clear filters
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}