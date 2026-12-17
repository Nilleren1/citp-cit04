import type { PersonSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import ImageFor from "./ImageFor";
import { idFromUrl } from "../services/api.ts";
import { Link } from "react-router";

interface PersonCardProps {
  person: PersonSummaryDto;
}

/** One person in a list. */
export default function PersonCard({ person }: PersonCardProps) {
  // The url ends with the nconst: http://localhost:3000/persons/nm0000138
  const nconst = idFromUrl(person.url);

  return (
    <article className="card person-card h-100 position-relative overflow-hidden">
      <div className="person-photo">
        <ImageFor nconst={nconst} name={person.name} />
      </div>
      <div className="card-body p-3">
        <h2 className="h6 mb-1 title-clamp">
          {/* stretched-link makes the whole card clickable */}
          <Link to={`/persons/${nconst}`} className="stretched-link text-reset text-decoration-none">
            {person.name}
          </Link>
        </h2>
        <p className="small text-secondary mb-0 title-clamp" style={{ minHeight: "3em" }}>
          {person.professions.length > 0 ? person.professions.join(", ") : "No professions listed"}
        </p>
      </div>
    </article>
  );
}
