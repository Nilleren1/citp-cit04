import { Navigate, NavLink, Route, Routes } from "react-router";

import SearchBar from "./components/SearchBar.tsx";
import HomePage from "./pages/HomePage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import PersonPage from "./pages/PersonsPage.tsx";
import SearchPage from "./pages/SearchPage.tsx";
import TitlesPage from "./pages/titles/TitlesPage.tsx";
import TitleDetailsPage from "./pages/titles/TitleDetailsPage.tsx";
import ScrollToTop from "./components/ScrollToTop.tsx";
import PersonDetailsPage from "./pages/persons/PersonDetailsPage.tsx";
import { useAuth } from "./helpers/auth-context.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import SignupPage from "./pages/SignupPage.tsx";
import RequireAuth from "./components/RequireAuth.tsx";
import UserLayout from "./pages/user/UserLayout.tsx";
import HistoryPage from "./pages/user/SearchHistoryPage.tsx";
import RatingsPage from "./pages/user/RatingsPage.tsx";
import BookmarksPage from "./pages/user/BookmarksPage.tsx";
import SettingsPage from "./pages/user/SettingsPage.tsx";

/** Stands in for a page that is not built yet. */
function ComingSoon({ title }: { title: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p>Coming soon.</p>
    </>
  );
}

/** The frame around every page: the menu, the current page and the footer. */
function App() {
  const { session, isLoggedIn, logout } = useAuth();
  return (
    <>
      <ScrollToTop />
      <nav aria-label="Main">
        <ul>
          <li>
            {/* end: Home is only marked active on "/", not on every url that starts with "/". */}
            <NavLink to="/" end>
              Discover
            </NavLink>
          </li>
          <li>
            {/* Not in the site structure diagram: kept until Movies and TV list titles themselves. */}
            <NavLink to="/titles">Titles</NavLink>
          </li>
          <li>
            <NavLink to="/movies">Movies</NavLink>
          </li>
          <li>
            <NavLink to="/tv">TV</NavLink>
          </li>
          <li>
            <SearchBar />
          </li>
          <li>
            <NavLink to="/persons">People</NavLink>
          </li>
          {isLoggedIn ? (
            <>
              <li><NavLink to="/user">{session!.username}</NavLink></li>
              <li><button onClick={logout}>Log out</button></li>
            </>
          ) : (
            <>
              <li><NavLink to="/login">Log in</NavLink></li>
              <li><NavLink to="/signup">Sign up</NavLink></li>
            </>
          )}
        </ul>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/titles" element={<TitlesPage />} />
          <Route path="/titles/:tconst" element={<TitleDetailsPage />} />
          <Route path="/movies" element={<ComingSoon title="Movies" />} />
          <Route path="/tv" element={<ComingSoon title="TV" />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/persons" element={<PersonPage />} />
          <Route path="/persons/:nconst" element={<PersonDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/user" element={<RequireAuth><UserLayout /></RequireAuth>}>
            <Route index element={<Navigate to="ratings" replace />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="ratings" element={<RatingsPage />} />
            <Route path="bookmarks" element={<BookmarksPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer>
        <p>&copy; 2024 Movinator. All rights reserved.</p>
      </footer>
    </>
  );
}

export default App;
