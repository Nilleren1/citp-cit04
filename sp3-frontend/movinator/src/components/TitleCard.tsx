import type { TitleSummaryDto } from '../../../../sp2-backend/src/dto/types.ts';

interface TitleCardProps {
  title: TitleSummaryDto;
}

/** One title in a list. */
export default function TitleCard({ title }: TitleCardProps) {
  return (
    <article>
      {title.poster !== null
        ? <img src={title.poster} alt={`Poster for ${title.title}`} width={120} />
        : <p>No poster</p>}
      <h2>{title.title}</h2>
      <p>{title.startYear ?? 'Unknown year'} · {title.type}</p>
      {/* Checked against null, because a rating of 0 is still a rating. */}
      <p>{title.averageRating !== null ? `Rating: ${title.averageRating.toFixed(1)}` : 'No rating'}</p>
    </article>
  );
}
