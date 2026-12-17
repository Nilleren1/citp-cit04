import "./TitleCard.css";
import { useState } from "react";
import { Link } from "react-router";
import type { TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import { idFromUrl } from "../services/api.ts";

interface TitleCardProps {
  title: TitleSummaryDto;
}

/** One title in a list: the poster, the name, the year and type, and the rating. */
export default function TitleCard({ title }: TitleCardProps) {
  const [posterFailed, setPosterFailed] = useState(false);

  return (
    <article className="title-card">
      <div className="title-card-poster">
        {title.poster !== null && !posterFailed ? (
          <img
            src={title.poster}
            alt={`Poster for ${title.title}`}
            loading="lazy"
            onError={() => setPosterFailed(true)}
          />
        ) : (
          <span>No poster</span>
        )}
      </div>

      <div className="title-card-body">
        <h2>
          {/* The link covers the whole card (see TitleCard.css), but only the name is its text. */}
          <Link to={`/titles/${idFromUrl(title.url)}`}>{title.title}</Link>
        </h2>
        <p>
          {title.startYear ?? "Unknown year"} · {title.type}
        </p>
        {/* Checked against null, because a rating of 0 is still a rating. */}
        <p className="title-card-rating">
          {title.averageRating !== null ? (
            <>
              <span className="title-card-star" aria-hidden="true">
                ★
              </span>{" "}
              <span className="visually-hidden">Rating </span>
              <strong>{title.averageRating.toFixed(1)}</strong>
            </>
          ) : (
            "No rating"
          )}
        </p>
      </div>
    </article>
  );
}
