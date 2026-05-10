import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

/**
 * PrivateRoute - Generic route protection
 * Use AdminRoute, ProviderRoute, or SubscriberRoute for role-specific protection
 * This defaults to admin routes for backward compatibility
 */
const PrivateRoute = ({ children, redirectTo = "/admin/login" }) => {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default PrivateRoute;
