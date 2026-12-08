import { useSearchParams } from "react-router";

/** Search results. A placeholder for now: it only shows what was searched for. */
export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  return (
    <>
      <h1>Search results</h1>
      <p>Results for “{query}” are coming soon.</p>
    </>
  );
}
