import "./SearchSuggestions.css";

/** One suggestion: what the list shows, and the page that choosing it opens. */
export type Suggestion = {
  /** The tconst or nconst. Unique in the list, so it also makes the option's element id. */
  id: string;
  label: string;
  detail: string;
  to: string;
};

/** Suggestions under a heading, such as Titles or People. */
export type SuggestionGroup = { name: string; options: Suggestion[] };

type SearchSuggestionsProps = {
  /** The id of the list. The search field points at it, and the options' ids start with it. */
  id: string;
  open: boolean;
  groups: SuggestionGroup[];
  /** The option highlighted with the arrow keys, or null. */
  activeId: string | null;
  onPick: (suggestion: Suggestion) => void;
};

/**
 * The list under the search field (an ARIA listbox). The keyboard focus stays in the field the
 * whole time: the field's aria-activedescendant tells screen readers which option is highlighted.
 * Bootstrap's dropdown classes give the look, without Bootstrap's dropdown behaviour.
 */
export default function SearchSuggestions({
  id,
  open,
  groups,
  activeId,
  onPick,
}: SearchSuggestionsProps) {
  return (
    <div
      id={id}
      role="listbox"
      aria-label="Suggestions"
      // Always on the page, so the field's aria-controls points at something; hidden until "show".
      className={`search-suggestions dropdown-menu w-100 top-100 start-0 mt-1${open ? " show" : ""}`}
    >
      {groups.map((group) => (
        <div
          key={group.name}
          role="group"
          aria-labelledby={`${id}-${group.name}`}
        >
          <div
            id={`${id}-${group.name}`}
            role="presentation"
            className="dropdown-header"
          >
            {group.name}
          </div>
          {group.options.map((option) => (
            <div
              key={option.id}
              id={`${id}-${option.id}`}
              role="option"
              aria-selected={option.id === activeId}
              className={`dropdown-item d-flex justify-content-between gap-3${option.id === activeId ? " active" : ""}`}
              // Keeps the focus in the search field. Otherwise the field would lose it on mouse
              // down, which closes the list before the click arrives.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onPick(option)}
            >
              <span className="text-truncate">{option.label}</span>
              <span className="small opacity-75 text-nowrap">
                {option.detail}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
