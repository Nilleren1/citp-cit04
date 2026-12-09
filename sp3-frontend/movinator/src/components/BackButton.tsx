import "./BackButton.css";
import { useLocation, useNavigate } from "react-router";

interface BackButtonProps {
  /** Where to go when there is no earlier page in the app, e.g. "/titles". */
  fallback: string;
}

/**
 * Goes back one page, like the browser's back button, so a list keeps its page number.
 * A page opened straight from a link or a bookmark has nothing in the app before it,
 * and going back would leave the site, so then it goes to fallback instead.
 */
export default function BackButton({ fallback }: BackButtonProps) {
  const navigate = useNavigate();
  // The router gives the first page loaded in this tab the key "default".
  const hasEarlierPage = useLocation().key !== "default";

  return (
    <button
      type="button"
      className="back-button"
      onClick={() => (hasEarlierPage ? navigate(-1) : navigate(fallback))}
    >
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
