import type { PersonSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import ImageFor from "./ImageFor";
import { idFromUrl } from "../services/api.ts";

interface PersonCardProps {
  person: PersonSummaryDto;
}

/** One person in a list. */
export default function PersonCard({ person }: PersonCardProps) {
  // The url ends with the nconst: http://localhost:3000/persons/nm0000138
  const nconst = idFromUrl(person.url);

  return (
    <article>
      <ImageFor nconst={nconst} name={person.name} />
      <h2>{person.name}</h2>
      <p>{person.professions.join(", ")}</p>
    </article>
  );
}
