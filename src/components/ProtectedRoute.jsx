import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, role, loading } = useAuth();

  // Wait until Firebase finishes checking the login session
  if (loading) {
    return <p>Loading your account...</p>;
  }

  // Redirect users who are not logged in
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Redirect users without the required role
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;