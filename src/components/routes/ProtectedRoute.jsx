import { Navigate, Outlet } from "react-router-dom";
import { getStorageData } from "../../utils/localStorage";

function ProtectedRoute({ allowedRole }) {
  const currentUser = getStorageData("currentUser", null);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    const correctDashboard =
      currentUser.role === "teacher" ? "/teacher" : currentUser.role === "admin" ? "/admin" : "/student";

    return <Navigate to={correctDashboard} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;