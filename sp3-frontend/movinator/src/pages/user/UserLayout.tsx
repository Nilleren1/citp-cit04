import { NavLink, Outlet } from "react-router";

export default function UserLayout() {
  return (
    <>
      <nav aria-label="Your library">
        <NavLink to="/user/history">History</NavLink>
        <NavLink to="/user/ratings">Ratings</NavLink>
        <NavLink to="/user/bookmarks">Bookmarks</NavLink>
        <NavLink to="/user/settings">Settings</NavLink>
      </nav>
      <Outlet />
    </>
  );
}