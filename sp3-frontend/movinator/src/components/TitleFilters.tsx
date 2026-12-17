import { useEffect, useState, type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import { FILTER_PARAMS } from "../helpers/titleFilters.ts";
import { getGenres } from "../services/titles.ts";

export default function TitleFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [genres, setGenres] = useState<string[]>([]);

  const [values, setValues] = useState({
    genre: searchParams.get("genre") ?? "",
    year: searchParams.get("year") ?? "",
    minRating: searchParams.get("minRating") ?? "",
    sort: searchParams.get("sort") ?? "",
  });

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(console.error);
  }, []);

  const set = (name: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [name]: e.target.value }));

  const active = FILTER_PARAMS.some((name) => searchParams.has(name));

  function apply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const name of FILTER_PARAMS) {
        const value = values[name].trim();
        if (value) next.set(name, value);
        else next.delete(name);
      }
      next.delete("page");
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
            <select
              id="f-genre"
              className="form-select"
              value={values.genre}
              onChange={set("genre")}
            >
              <option value="">Any</option>
              {genres.map((genre) => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-lg-2">
            <label htmlFor="f-year" className="form-label small">Year</label>
            <input id="f-year" className="form-control" value={values.year} onChange={set("year")}
                   inputMode="numeric" pattern="\d{4}" title="A year with four digits" placeholder="Any" />
          </div>

          <div className="col-6 col-lg-2">
            <label htmlFor="f-rating" className="form-label small">Minimum rating</label>
            <input type="number" id="f-rating" className="form-control" min={1} max={10} step={0.1}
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