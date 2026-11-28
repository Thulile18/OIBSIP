import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { ROLE_ADMIN } from "../constants";

// Only lets the right kind of person see a page
function ProtectedRoute({ role, children }) {
  const { user } = useAuth();

  // Not logged in: go to the right login page
  if (!user) {
    return <Navigate to={role === ROLE_ADMIN ? "/admin/login" : "/login"} replace />;
  }

  // Logged in as the wrong kind of person: go to their own page
  if (user.role !== role) {
    return <Navigate to={user.role === ROLE_ADMIN ? "/admin/inventory" : "/dashboard"} replace />;
  }

  return children;
}

export default ProtectedRoute;
