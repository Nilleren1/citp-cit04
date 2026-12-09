import { useEffect } from "react";
import { useLocation } from "react-router";

/**
 * Scrolls to the top when the page changes. BrowserRouter changes the url without a page load,
 * so the browser keeps the old scroll position unless something resets it.
 * Watches only the path: changing ?page= or ?limit= on a list is the same page.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // instant: Bootstrap turns on smooth scrolling for the whole page,
    // which would make every new page slide up from where the old one was.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  // Has no output of its own: it only runs the effect.
  return null;
}
