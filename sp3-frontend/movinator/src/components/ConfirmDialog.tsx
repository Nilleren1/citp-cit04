import { useId, type ReactNode } from "react";
import { Modal } from "react-bootstrap";

interface ConfirmDialogProps {
  show: boolean;
  /** The question, e.g. "Delete your account?". */
  title: string;
  /** What will happen if the visitor confirms. */
  children: ReactNode;
  /** The confirm button's text. It says what it does, e.g. "Delete account", which "OK" would not. */
  confirmLabel: string;
  /** Called after the visitor confirms. The dialog has already called onClose. */
  onConfirm: () => void;
  /** Cancel, Escape, the × and a click outside all close the dialog without doing anything. */
  onClose: () => void;
}

/**
 * Asks before something is deleted. Used instead of window.confirm, which looks like the browser
 * and not like the app, and which Chrome lets the visitor turn off for a page: after that it
 * answers "Cancel" at once, and the delete button seems to do nothing.
 */
export default function ConfirmDialog({ show, title, children, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const titleId = useId();

  return (
    <Modal show={show} onHide={onClose} centered aria-labelledby={titleId}>
      <Modal.Header closeButton>
        <Modal.Title as="h2" id={titleId} className="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-secondary">{children}</Modal.Body>
      <Modal.Footer>
        {/* Cancel has the focus, so pressing Enter in a dialog opened by mistake deletes nothing.
            The Modal puts the focus back on the button that opened it when it closes. */}
        <button type="button" className="btn btn-outline-secondary" onClick={onClose} autoFocus>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          {confirmLabel}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
