import { useState, type ReactNode } from "react";

interface AuthFieldProps {
  id: string;
  label: string;
  /** A password field gets a Show/Hide button. */
  type?: "text" | "password";
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Shown under the field, which turns red. Leave it out while the value is fine. */
  error?: string | null;
  /** Shown under the field while there is no error, e.g. a rule for the value. */
  hint?: ReactNode;
  /** Turns the field green, e.g. when the two passwords match. */
  valid?: boolean;
  autoComplete: string;
  autoFocus?: boolean;
  maxLength?: number;
}

/** A Bootstrap floating-label field with its error message, for the login and signup forms. */
export default function AuthField({
  id, label, type = "text", value, onChange, onBlur, error, hint, valid, autoComplete, autoFocus, maxLength,
}: AuthFieldProps) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const state = error ? " is-invalid" : valid ? " is-valid" : "";
  // Screen readers read the error (or else the hint) after the label.
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const floating = (
    <div className={`form-floating${state}`}>
      <input
        id={id}
        className={`form-control${state}`}
        type={isPassword && !shown ? "password" : "text"}
        // form-floating needs a placeholder to know when the field is empty; it is never shown.
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        // Usernames and passwords must be typed exactly: phones should not capitalise or correct them.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );

  // The feedback goes after the field (and after the button in a group): Bootstrap shows it
  // with the sibling selector .is-invalid ~ .invalid-feedback.
  const feedback = error && <div id={`${id}-error`} className="invalid-feedback">{error}</div>;

  return (
    <div className="mb-3">
      {isPassword ? (
        <div className="input-group has-validation">
          {floating}
          <button
            type="button"
            className="btn btn-outline-secondary auth-reveal"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
          >
            {shown ? "Hide" : "Show"}
          </button>
          {feedback}
        </div>
      ) : (
        <>
          {floating}
          {feedback}
        </>
      )}
      {!error && hint && <div id={`${id}-hint`} className="form-text">{hint}</div>}
    </div>
  );
}
