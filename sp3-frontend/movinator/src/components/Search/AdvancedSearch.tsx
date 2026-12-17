import { useId, useState, type SubmitEvent } from "react";
import { Button, Col, Collapse, Form, Row } from "react-bootstrap";
import type { SearchField } from "../../helpers/search-url.ts";

type AdvancedSearchProps = {
  /** The fields to show: TITLE_FIELDS or PERSON_FIELDS. */
  fields: readonly SearchField[];
  /** What the url searches for now. The form starts with these filled in. */
  values: Partial<Record<string, string>>;
  /** Whether the form is shown from the start, or hidden behind the button. */
  defaultOpen: boolean;
  /** Called with only the fields that have text in them, and never with none. */
  onSearch: (values: Record<string, string>) => void;
};

/**
 * A form that searches one field at a time, behind an "Advanced search" button.
 * The inputs keep their own text (no state per field), and the form reads them when it is sent.
 */
export default function AdvancedSearch({
  fields,
  values,
  defaultOpen,
  onSearch,
}: AdvancedSearchProps) {
  // A unique id, so the button can say which part of the page it opens and closes.
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [empty, setEmpty] = useState(false);

  function search(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // Every input in the form with a name attribute, by that name.
    const data = new FormData(event.currentTarget);
    const filled: Record<string, string> = {};
    for (const { name } of fields) {
      const value = data.get(name)?.toString().trim();
      if (value) filled[name] = value;
    }
    // With no fields at all, the API returns the whole unfiltered list, which isn't a search.
    if (Object.keys(filled).length === 0) {
      setEmpty(true);
      return;
    }
    setEmpty(false);
    onSearch(filled);
  }

  return (
    <div className="mb-3">
      <Button
        variant="link"
        className="px-0"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-controls={id}
        aria-expanded={open}
      >
        Advanced search <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </Button>

      <Collapse in={open}>
        <div id={id}>
          <Form onSubmit={search} className="pt-2 pb-3">
            <Row className="g-3">
              {fields.map((field) => (
                <Col md={6} key={field.name}>
                  <Form.Group controlId={`${id}-${field.name}`}>
                    <Form.Label>{field.label}</Form.Label>
                    <Form.Control
                      name={field.name}
                      defaultValue={values[field.name] ?? ""}
                    />
                  </Form.Group>
                </Col>
              ))}
            </Row>

            {empty && (
              <p role="alert" className="text-danger mt-3">
                Fill in at least one field.
              </p>
            )}

            <Button type="submit" className="mt-3">
              Search
            </Button>
          </Form>
        </div>
      </Collapse>
    </div>
  );
}
