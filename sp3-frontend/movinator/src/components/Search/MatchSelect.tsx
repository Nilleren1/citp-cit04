import { Form } from "react-bootstrap";
import { MATCH_MODES, type MatchMode } from "../../helpers/search-url.ts";

/** The match modes in plain words. */
const LABELS: Record<MatchMode, string> = {
  exact: "All words",
  best: "Best match",
  weighted: "Weighted (rare words count more)",
};

type MatchSelectProps = {
  /** undefined is the default substring search, which sends no match to the API. */
  value: MatchMode | undefined;
  onChange: (match: MatchMode | undefined) => void;
};

/** How the words of a title search must match. */
export default function MatchSelect({ value, onChange }: MatchSelectProps) {
  return (
    <Form.Group
      controlId="match-select"
      className="d-flex align-items-center gap-2 mb-3"
    >
      <Form.Label className="mb-0">Match</Form.Label>
      <Form.Select
        className="w-auto"
        value={value ?? ""}
        onChange={(event) =>
          // "" (Contains the text) isn't in MATCH_MODES, so it becomes undefined.
          onChange(MATCH_MODES.find((mode) => mode === event.target.value))
        }
      >
        <option value="">Contains the text</option>
        {MATCH_MODES.map((mode) => (
          <option key={mode} value={mode}>
            {LABELS[mode]}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  );
}
