import { useLocation, useNavigate } from "react-router";

/** Returns a function that sends the visitor to the login page and back to this page afterwards. */
export function useLoginRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  return () => navigate("/login", { state: { from: location } });
}