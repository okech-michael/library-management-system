import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useReadingList } from "../context/ReadingListContext.jsx";

export default function Navbar() {
  const { count } = useReadingList();
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Library home">
        <span className="brand-mark" aria-hidden="true">L</span>
        <span className="brand-name">The Reading Room</span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link className="nav-link" to="/spaces/book">Book a space</Link>
        <Link className="nav-list-link" to="/reading-list">
          Reading list <span className="nav-count">{count}</span>
        </Link>
        {token ? (
          <button className="nav-auth-button" type="button" onClick={handleLogout}>
            Sign out
          </button>
        ) : (
          <Link className="nav-auth-link" to="/login">Sign in</Link>
        )}
      </nav>
    </header>
  );
}
