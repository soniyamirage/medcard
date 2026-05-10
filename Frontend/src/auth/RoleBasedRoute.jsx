import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

/**
 * AdminRoute - Protects admin routes.
 * Requires the user to be authenticated as an admin AND within the 4-hour
 * session window. Any other authenticated user (subscriber/provider) is
 * redirected to the admin login page, not granted access.
 */
export const AdminRoute = ({ children }) => {
  const { token, userRole, isAdminSessionValid } = useAuth();

  // Must have a token and be strictly an admin role
  if (!token || userRole !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  // Admin session must be within the 4-hour active window
  if (!isAdminSessionValid()) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

/**
 * ProviderRoute - Protects provider routes
 * Redirects to /provider/login if not authenticated
 */
export const ProviderRoute = ({ children }) => {
  const { token, userRole } = useAuth();
  
  // Also check localStorage directly as fallback for initial page load
  const storedToken = localStorage.getItem("access_token");
  const storedRole = localStorage.getItem("user_role");
  const isAuthenticated = token || storedToken;
  const role = userRole || storedRole;

  if (!isAuthenticated) {
    return <Navigate to="/provider/login" replace />;
  }

  // Strict role checking - only allow provider role
  if (role && role !== 'provider') {
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * SubscriberRoute - Protects subscriber routes
 * Redirects to /subscriber/login if not authenticated
 */
export const SubscriberRoute = ({ children }) => {
  const { token, userRole } = useAuth();
  
  // Also check localStorage directly as fallback for initial page load
  const storedToken = localStorage.getItem("access_token");
  const isAuthenticated = token || storedToken;

  if (!isAuthenticated) {
    return <Navigate to="/subscriber/login" replace />;
  }

  // Optional: Check if user has subscriber role
  // if (userRole !== 'subscriber') {
  //   return <Navigate to="/" replace />;
  // }

  return children;
};
