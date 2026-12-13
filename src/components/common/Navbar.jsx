import { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useNavIndicator from "../../hooks/useNavIndicator";

const PAGE_KEYS = { "/": "home", "/login": "login", "/signup": "signup" };

function Navbar() {
  const navRef = useRef(null);
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState(null);
  // One pill: it sits on the page you are on (or "Sign up" on other pages, like the college step)
  // and slides to whichever link the mouse is over.
  const on = hovered || PAGE_KEYS[pathname] || "signup";
  const indicator = useNavIndicator(navRef, on);
  const cls = (key, base) => (on === key ? `${base} is-on` : base);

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

        <nav className="navbar-nav" aria-label="Main navigation" ref={navRef} onPointerLeave={() => setHovered(null)}>
          <span aria-hidden="true" {...indicator} />
          <Link to="/" data-nav="home" className={cls("home", "nav-link")} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("home")}>
            Home
          </Link>

          <Link to="/login" data-nav="login" className={cls("login", "nav-link")} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("login")}>
            Login
          </Link>

          <Link to="/signup" data-nav="signup" className={cls("signup", "nav-link nav-link-strong")} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered("signup")}>
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;