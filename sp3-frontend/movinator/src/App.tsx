import { Navigate, Route, Routes, useLocation } from "react-router";
import AppNavbar from "./components/AppNavbar.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import SessionExpiredBanner from "./components/SessionExpiredBanner.tsx";
import { Container } from "react-bootstrap";
import HomePage from "./pages/HomePage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import PersonPage from "./pages/PersonsPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import TitlesPage from "./pages/titles/TitlesPage.tsx";
import TitleDetailsPage from "./pages/titles/TitleDetailsPage.tsx";
import ScrollToTop from "./components/ScrollToTop.tsx";
import PersonDetailsPage from "./pages/persons/PersonDetailsPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import SignupPage from "./pages/SignupPage.tsx";
import RequireAuth from "./components/RequireAuth.tsx";
import UserLayout from "./pages/user/UserLayout.tsx";
import HistoryPage from "./pages/user/SearchHistoryPage.tsx";
import RatingsPage from "./pages/user/RatingsPage.tsx";
import BookmarksPage from "./pages/user/BookmarksPage.tsx";
import SettingsPage from "./pages/user/SettingsPage.tsx";

/** The frame around every page: the menu, the current page and the footer. */
function App() {
  const { pathname } = useLocation();

  return (
    <>
      <ScrollToTop />
      <AppNavbar />
      <SessionExpiredBanner />
      <Container as="main" className="py-4 flex-grow-1">
        {/* A page that crashes shows a message; the menu stays, and opening another page clears it. */}
        <ErrorBoundary resetKey={pathname}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/titles" element={<TitlesPage />} />
            <Route path="/titles/:tconst" element={<TitleDetailsPage />} />
            <Route
              path="/movies"
              element={<TitlesPage type="movie" heading="Movies" />}
            />
            <Route
              path="/tv"
              element={<TitlesPage type="tvSeries" heading="TV Series" />}
            />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/persons" element={<PersonPage />} />
            <Route path="/persons/:nconst" element={<PersonDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/user"
              element={
                <RequireAuth>
                  <UserLayout />
                </RequireAuth>
              }
            >
              <Route index element={<Navigate to="ratings" replace />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="ratings" element={<RatingsPage />} />
              <Route path="bookmarks" element={<BookmarksPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </Container>
      <footer className="border-top py-3 small text-secondary">
        <Container>&copy; {new Date().getFullYear()} Movinator</Container>
      </footer>
    </>
  );
}

export default App;
