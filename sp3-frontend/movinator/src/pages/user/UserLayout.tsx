import { NavLink, Outlet } from "react-router";

export default function UserLayout() {
  return (
    <div className="container-lg px-4">
      <nav aria-label="Your library" className="nav library-nav border-bottom mb-4">
        <NavLink to="/user/history" className="nav-link">History</NavLink>
        <NavLink to="/user/ratings" className="nav-link">Ratings</NavLink>
        <NavLink to="/user/bookmarks" className="nav-link">Bookmarks</NavLink>
        <NavLink to="/user/settings" className="nav-link">Settings</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}