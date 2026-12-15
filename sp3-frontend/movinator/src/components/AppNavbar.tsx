import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Container, Nav, Navbar, NavDropdown } from "react-bootstrap";
import SearchBar from "./SearchBar.tsx";
import { useAuth } from "../helpers/auth-context.tsx";

/** The main menu: the content types, the search field and the account menu. */
export default function AppNavbar() {
  const { session, isLoggedIn, logout } = useAuth();
  const location = useLocation();

  // Whether the menu is open on a narrow screen (the hamburger button).
  const [expanded, setExpanded] = useState(false);
  // The menu closes after every navigation: a link, the brand or a search.
  // Done while rendering, like the query in SearchBar, instead of in an effect.
  const [menuFor, setMenuFor] = useState(location.key);
  if (location.key !== menuFor) {
    setMenuFor(location.key);
    setExpanded(false);
  }

  function handleLogout() {
    // Logging out doesn't change the url, so close the menu here.
    setExpanded(false);
    logout();
  }

  return (
    <Navbar
      aria-label="Main"
      expand="lg"
      sticky="top"
      className="bg-body-tertiary border-bottom"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container>
        <Navbar.Brand as={Link} to="/">
          Movinator
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav>
            {/* end: Discover is only active on "/", not on every url that starts with "/". */}
            <Nav.Link as={NavLink} to="/titles" end>
              Discover
            </Nav.Link>
            <Nav.Link as={NavLink} to="/movies">
              Movies
            </Nav.Link>
            <Nav.Link as={NavLink} to="/tv">
              TV
            </Nav.Link>
            <Nav.Link as={NavLink} to="/persons">
              People
            </Nav.Link>
          </Nav>

          <SearchBar />

          <Nav>
            {isLoggedIn ? (
              <NavDropdown
                id="account-menu"
                title={session!.username}
                align="end"
                active={location.pathname.startsWith("/user")}
              >
                <NavDropdown.Item as={NavLink} to="/user/history">
                  History
                </NavDropdown.Item>
                <NavDropdown.Item as={NavLink} to="/user/ratings">
                  Ratings
                </NavDropdown.Item>
                <NavDropdown.Item as={NavLink} to="/user/bookmarks">
                  Bookmarks
                </NavDropdown.Item>
                <NavDropdown.Item as={NavLink} to="/user/settings">
                  Settings
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item as="button" onClick={handleLogout}>
                  Log out
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Log in
                </Nav.Link>
                <Nav.Link as={NavLink} to="/signup">
                  Sign up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
