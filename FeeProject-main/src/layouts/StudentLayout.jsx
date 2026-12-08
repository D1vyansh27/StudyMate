import { Link, Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import NotificationBell from "../components/common/NotificationBell";
import Avatar from "../components/common/Avatar";
import LiveClassPopup from "../components/common/LiveClassPopup";
import { getStorageData, removeStorageData } from "../utils/localStorage";

function StudentLayout() {
  const navigate = useNavigate();
  const currentUser = getStorageData("currentUser", null);

  const handleLogout = () => {
    removeStorageData("currentUser");
    navigate("/");
  };

  return (
    <div className="dashboard-layout">
      <LiveClassPopup />
      <Sidebar role="student" />

      <div className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-greeting">Welcome back</p>
            <h1>{currentUser?.name || "Student"}</h1>
          </div>

          <div className="dashboard-header-actions">
            <NotificationBell />
            <Link to="/profile" className="profile-link">
              <Avatar user={currentUser} size={28} /> Profile
            </Link>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;