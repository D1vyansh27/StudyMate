import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </span>
          StudyMate
        </Link>

        <nav className="navbar-nav" aria-label="Main navigation">
          <Link to="/" className="nav-link">
            Home
          </Link>

          <Link to="/login" className="nav-link">
            Login
          </Link>

          <Link to="/signup" className="nav-link btn btn-outline">
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;