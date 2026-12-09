import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { CoPlayerDto } from "../../../../sp2-backend/src/dto/types.ts";
import { idFromUrl } from "../services/api.ts";
import { getCoPlayers } from "../services/persons.ts";
import ImageFor from "./ImageFor.tsx";

interface CoStarsProps {
  nconst: string;
  sort: "frequency" | "popularity";
  heading: string;
}

/**
 * A row of five actors the person has acted with. It loads its own list, so the rest of
 * the page does not wait for it. It shows nothing for someone who has never acted
 * (co-stars only count actors), and nothing if the request fails.
 */
export default function CoStars({ nconst, sort, heading }: CoStarsProps) {
  // Kept with the person they belong to, so going to another person never shows the old row.
  const [result, setResult] = useState<{
    nconst: string;
    coStars: CoPlayerDto[];
  } | null>(null);
  const coStars = result?.nconst === nconst ? result.coStars : [];

  useEffect(() => {
    let ignore = false;

    getCoPlayers(nconst, sort, 5)
      .then((page) => {
        if (!ignore) setResult({ nconst, coStars: page.items });
      })
      .catch((err) => console.error("co-stars fetch failed", err));

    return () => {
      ignore = true;
    };
  }, [nconst, sort]);

  if (coStars.length === 0) return null;

  return (
    <section className="details-section">
      <h2>{heading}</h2>
      <div className="border rounded p-3">
        {/* Bootstrap's grid: 2 in a row on a phone, 3 on a tablet, all 5 from md up. */}
        <ul className="row row-cols-2 row-cols-sm-3 row-cols-md-5 g-3 justify-content-center list-unstyled mb-0">
          {coStars.map((coStar) => {
            const id = idFromUrl(coStar.url);
            return (
              <li
                key={coStar.url}
                className="col position-relative d-flex flex-column align-items-center gap-1 text-center small"
              >
                <ImageFor
                  nconst={id}
                  name={coStar.name}
                  width={64}
                  height={64}
                  className="rounded-circle object-fit-cover mb-1"
                />
                {/* stretched-link makes the whole box clickable, but only the name is the link's text. */}
                <Link
                  to={`/persons/${id}`}
                  className="stretched-link link-body-emphasis link-underline-opacity-0 link-underline-opacity-75-hover"
                >
                  {coStar.name}
                </Link>
                <span className="small">
                  {coStar.titleCount}{" "}
                  {coStar.titleCount === 1 ? "title" : "titles"} together
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
