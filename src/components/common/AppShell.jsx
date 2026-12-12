import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar, { TabBar } from "./Sidebar";
import NotificationBell from "./NotificationBell";
import NotificationToast from "./NotificationToast";
import Avatar from "./Avatar";
import { getStorageData, removeStorageData } from "../../utils/localStorage";
import { apiEnabled, setSessionExpiredHandler } from "../../services/api";
import { clearSession, onSyncError, pullAll } from "../../services/sync";

// One shell for student, teacher and admin: sidebar, top bar and the page outlet.
// On phones the sidebar becomes a drawer opened from the menu button.
const TabBarRoles = ["student", "teacher"];

function AppShell({ role, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getStorageData("currentUser", null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const [syncError, setSyncError] = useState("");

  // Connected to the Java backend: download fresh data now and every 5 seconds (live classes, new posts, grades...).
  useEffect(() => {
    if (!apiEnabled) return undefined;
    setSessionExpiredHandler(() => {
      clearSession();
      window.location.assign("/login");
    });
    pullAll();
    const timer = setInterval(pullAll, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => onSyncError((message) => {
    setSyncError(message);
    setTimeout(() => setSyncError(""), 6000);
  }), []);

  const handleLogout = () => {
    if (apiEnabled) clearSession();
    else removeStorageData("currentUser");
    navigate("/");
  };

  return (
    <div className="dashboard-layout">
      {children}
      <NotificationToast />
      <Sidebar role={role} open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <div className="dashboard-content">
        <header className="dashboard-header">
          <button type="button" className="menu-button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </button>

          <div className="dashboard-header-actions">
            <NotificationBell />
            <Link to="/profile" className="profile-link">
              <Avatar user={currentUser} size={28} />
              <span className="profile-name">{currentUser?.name?.split(" ")[0] || "Profile"}</span>
            </Link>
            <button type="button" className="logout-button" onClick={handleLogout}>Log out</button>
          </div>
        </header>

        {syncError && <p className="sync-error" role="alert">{syncError}</p>}
        <main className={TabBarRoles.includes(role) ? "dashboard-main has-tabbar" : "dashboard-main"}>
          <Outlet />
        </main>
        <TabBar role={role} />
      </div>
    </div>
  );
}

export default AppShell;
