import { Navigate, Outlet, useLocation } from "react-router-dom";
import useCollege from "../../hooks/useCollege";

// Login and signup are only reachable after a college and its code were verified.
function CollegeGate() {
  const college = useCollege();
  const location = useLocation();

  if (!college) {
    return <Navigate to="/college" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export default CollegeGate;
