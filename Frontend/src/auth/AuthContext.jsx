import { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { get_domain } from "../utils/domain";

const AuthContext = createContext();

/** 4 hours in milliseconds — admin-only session lifetime */
const ADMIN_SESSION_DURATION = 4 * 60 * 60 * 1000;

/**
 * Checks localStorage at startup and clears any stale admin session
 * before React state is initialized, preventing a flash of incorrect auth.
 */
const getValidatedInitialToken = () => {
  const storedRole = localStorage.getItem("user_role");
  const storedToken = localStorage.getItem("access_token");

  if (!storedToken) return null;

  if (storedRole === "admin") {
    const sessionStart = localStorage.getItem("admin_session_start");
    const elapsed = sessionStart ? Date.now() - parseInt(sessionStart, 10) : Infinity;
    if (elapsed >= ADMIN_SESSION_DURATION) {
      // Admin session expired — wipe storage before any component mounts
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("username");
      localStorage.removeItem("user_role");
      localStorage.removeItem("admin_session_start");
      return null;
    }
  }

  return storedToken;
};

export const AuthProvider = ({ children }) => {
  // Initialize state from localStorage — admin sessions are validated for expiry on startup
  const [token, setToken] = useState(getValidatedInitialToken);
  const [user, setUser] = useState(() =>
    token === null && localStorage.getItem("user_role") === "admin"
      ? null
      : localStorage.getItem("username")
  );
  const [userRole, setUserRole] = useState(() =>
    token === null && localStorage.getItem("user_role") === "admin"
      ? null
      : localStorage.getItem("user_role")
  );
  const [subscriberData, setSubscriberData] = useState(() => {
    const saved = localStorage.getItem("subscriber_data");
    return saved ? JSON.parse(saved) : null;
  });
  const [providerData, setProviderData] = useState(() => {
    const saved = localStorage.getItem("provider_data");
    return saved ? JSON.parse(saved) : null;
  });

  /**
   * Login function - stores both tokens, role and updates state
   * @param {string} access - Access token
   * @param {string} refresh - Refresh token
   * @param {string} username - Username
   * @param {string} role - User role: 'admin', 'provider', or 'subscriber'
   * @param {object} subscriber - Subscriber data (optional, for subscriber logins)
   * @param {object} provider - Provider data (optional, for provider logins)
   */
  const login = (access, refresh, username, role = 'subscriber', subscriber = null, provider = null) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    localStorage.setItem("username", username);
    localStorage.setItem("user_role", role);
    setToken(access);
    setUser(username);
    setUserRole(role);

    // Admin sessions carry a start timestamp for the 4-hour expiry check.
    // Non-admin logins clear any previously stored admin_session_start.
    if (role === "admin") {
      localStorage.setItem("admin_session_start", Date.now().toString());
    } else {
      localStorage.removeItem("admin_session_start");
    }
    
    if (subscriber) {
      localStorage.setItem("subscriber_data", JSON.stringify(subscriber));
      setSubscriberData(subscriber);
    }
    
    if (provider) {
      localStorage.setItem("provider_data", JSON.stringify(provider));
      setProviderData(provider);
    }
  };

  /**
   * Update subscriber data
   */
  const updateSubscriberData = (data) => {
    localStorage.setItem("subscriber_data", JSON.stringify(data));
    setSubscriberData(data);
  };

  /**
   * Update provider data
   */
  const updateProviderData = (data) => {
    localStorage.setItem("provider_data", JSON.stringify(data));
    setProviderData(data);
  };

  /**
   * Provider-specific login function
   * @param {Object} loginResponse - Response from provider login API
   */
  const loginProvider = (loginResponse) => {
    const { access, refresh, provider, user_type } = loginResponse;
    const username = provider?.email || provider?.provider_code;
    
    login(access, refresh, username, user_type, null, provider);
  };

  /**
   * Check if current user is an active provider
   */
  const isActiveProvider = () => {
    return userRole === 'provider' && providerData?.activation_status === 'ACTIVE';
  };

  /**
   * Returns true when the current user is an admin AND their 4-hour session
   * window has not yet elapsed. Always false for non-admin roles.
   */
  const isAdminSessionValid = useCallback(() => {
    const role = userRole || localStorage.getItem("user_role");
    if (role !== "admin") return false;
    const sessionStart = localStorage.getItem("admin_session_start");
    if (!sessionStart) return false;
    return Date.now() - parseInt(sessionStart, 10) < ADMIN_SESSION_DURATION;
  }, [userRole]);

  /**
   * Logout function - cleans up storage and redirects based on role.
   * Always clears admin_session_start regardless of role.
   */
  const logout = useCallback((role = null) => {
    const currentRole = role || userRole || localStorage.getItem("user_role");
    
    // Clear only auth-specific keys — never call localStorage.clear() which
    // would wipe unrelated app data and cause collateral damage.
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");
    localStorage.removeItem("user_role");
    localStorage.removeItem("subscriber_data");
    localStorage.removeItem("provider_data");
    localStorage.removeItem("admin_session_start");
    setToken(null);
    setUser(null);
    setUserRole(null);
    setSubscriberData(null);
    setProviderData(null);
    
    // Role-based redirect
    if (currentRole === 'admin') {
      window.location.href = "/admin/login";
    } else if (currentRole === 'provider') {
      window.location.href = "/provider/login";
    } else if (currentRole === 'subscriber') {
      window.location.href = "/subscriber/login";
    } else {
      // Default to landing page if role unknown
      window.location.href = "/";
    }
  }, [userRole]);

  /**
   * Admin session watchdog — checks every 60 seconds whether the 4-hour
   * admin session window has elapsed. When it has, the admin is logged out.
   * Subscriber and Provider sessions are not affected by this guard.
   */
  useEffect(() => {
    if (!token || userRole !== "admin") return;

    const checkAdminSession = () => {
      if (!isAdminSessionValid()) {
        console.warn("[Auth] Admin session expired after 4 hours — logging out.");
        logout("admin");
      }
    };

    // Run immediately in case the tab was left open across the boundary
    checkAdminSession();

    const sessionTimer = setInterval(checkAdminSession, 60 * 1000); // every 60 s
    return () => clearInterval(sessionTimer);
  }, [token, userRole, isAdminSessionValid, logout]);

  /**
   * Auto-refresh logic
   *
   * Refresh the access token every 4 hours — comfortably inside the 6-hour
   * ACCESS_TOKEN_LIFETIME set on the backend.  This is the ONLY place that
   * calls /api/token/refresh/; the axios interceptor deliberately does NOT
   * refresh tokens itself, which eliminates the race condition that occurred
   * when two callers rotated the same token simultaneously.
   *
   * Behaviour by role:
   *   Admin      — refreshed every 4 h; the admin watchdog is the authoritative
   *                4-hour session cap and will log the admin out when it fires.
   *   Subscriber — refreshed every 4 h; no automatic logout — they stay logged
   *                in until they explicitly click "Log out".
   *   Provider   — same as subscriber.
   *
   * On a definitive refresh failure (401/403) the user is logged out.
   * On transient errors (network issues, 5xx) we log a warning but do NOT
   * log the user out — we retry at the next scheduled interval.
   */
  useEffect(() => {
    if (!token) return; // Not logged in — nothing to refresh

    const refreshInterval = setInterval(async () => {
      const refreshToken = localStorage.getItem("refresh_token");

      if (!refreshToken) return; // Nothing to work with

      try {
        // Use a plain axios call (not the `api` instance) so the request
        // interceptor does not add an Authorization header and the response
        // interceptor does not intercept this refresh call.
        const res = await axios.post(
          `${get_domain()}/api/token/refresh/`,
          { refresh: refreshToken },
          { headers: { "Content-Type": "application/json" } }
        );

        const newAccess = res.data.access;
        if (newAccess) {
          localStorage.setItem("access_token", newAccess);
          setToken(newAccess);
          console.debug("[Auth] Access token refreshed successfully.");
        }
        // ROTATE_REFRESH_TOKENS is disabled on the backend, so no new refresh
        // token is returned.  If it ever is, store it.
        if (res.data.refresh) {
          localStorage.setItem("refresh_token", res.data.refresh);
        }
      } catch (err) {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          // Refresh token is definitively invalid / expired — log out.
          console.warn("[Auth] Refresh token rejected — logging out.");
          logout();
        } else {
          // Transient error (network, 5xx).  Do NOT log out; retry next cycle.
          console.warn("[Auth] Token refresh failed (transient):", err.message);
        }
      }
    }, 4 * 60 * 60 * 1000); // every 4 hours — well within the 6-hour access token lifetime

    return () => clearInterval(refreshInterval);
  }, [token, logout]);

  /**
   * Sync React state when the axios interceptor silently refreshes a token.
   * The interceptor dispatches 'token-refreshed' with the new access token
   * so our in-memory state stays current without a full page reload.
   */
  useEffect(() => {
    const handleTokenRefreshed = (e) => {
      const newAccess = e.detail?.access;
      if (newAccess) {
        setToken(newAccess);
      }
    };

    window.addEventListener('token-refreshed', handleTokenRefreshed);
    return () => window.removeEventListener('token-refreshed', handleTokenRefreshed);
  }, []);

  /**
   * Listen for 'unauthorized' events dispatched by the axios interceptor.
   *
   * This event fires ONLY after the interceptor has already attempted (and
   * failed) to refresh the access token — meaning the refresh token itself
   * is invalid or missing.  At that point a logout is the only option.
   */
  useEffect(() => {
    const handleUnauthorized = () => {
      const currentToken = localStorage.getItem("access_token");
      if (currentToken) {
        console.warn("[Auth] Received unauthorized event — logging out.");
        logout();
      }
    };

    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, [logout]);

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ 
      token, 
      user, 
      userRole, 
      subscriberData,
      providerData,
      isAuthenticated, 
      login, 
      loginProvider,
      logout,
      updateSubscriberData,
      updateProviderData,
      isActiveProvider,
      isAdminSessionValid,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
