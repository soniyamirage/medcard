import axios from "axios";

/**
 * 1. DYNAMIC DOMAIN DETERMINATION
 * Detects if the app is running locally or in production.
 */
export const get_domain = () => {
  const isLocal =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  
  // If local, point to Django dev server; otherwise, use the current site origin
  //return "https://7mj327mb-8000.inc1.devtunnels.ms/";
  return isLocal ? "http://localhost:8000" : window.location.origin;
};

/**
 * 2. AXIOS INSTANCE SETUP
 */
const api = axios.create({
  baseURL: `${get_domain()}/api/`,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

/**
 * 3. REQUEST INTERCEPTOR: Auth Header
 * Standardized to look for "access_token".
 */
api.interceptors.request.use(
  (config) => {
    // Standardizing on 'access_token' for consistency
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * 4. RESPONSE INTERCEPTOR: 401 handler with transparent token refresh
 *
 * On a 401 from a protected endpoint the interceptor attempts to silently
 * refresh the access token using the stored refresh token.  Because
 * ROTATE_REFRESH_TOKENS is disabled on the backend, there is no race
 * condition even if multiple 401s arrive concurrently — the same refresh
 * token stays valid across all calls.
 *
 * Flow:
 *   1. First 401 on a protected endpoint triggers a refresh request.
 *   2. Concurrent 401s queue up and wait for that same refresh to finish.
 *   3. If refresh succeeds → all queued requests are retried transparently.
 *   4. If refresh fails definitively (401/403) → dispatch 'unauthorized' so
 *      AuthContext logs the user out with the correct role-based redirect.
 *   5. Auth/login/public endpoints are never intercepted.
 */
let _isRefreshing = false;
let _refreshQueue = [];     // callbacks waiting for the in-flight refresh

const _processQueue = (newToken) => {
  _refreshQueue.forEach(cb => cb(newToken));
  _refreshQueue = [];
};

const _rejectQueue = (err) => {
  _refreshQueue.forEach(cb => cb(null, err));
  _refreshQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Routes where a 401 is expected / normal (login forms, token endpoints).
    const isPublicEndpoint = [
      'admin-login',
      'subscriber-login',
      'provider-login',
      'admin-register',
      'subscriber/signup',
      'provider/register',
      'token/refresh',
      'password-reset',
      'forgot-password',
    ].some(route => originalRequest.url?.includes(route));

    if (error.response?.status !== 401 || isPublicEndpoint || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      // No refresh token at all — force logout.
      window.dispatchEvent(new Event('unauthorized'));
      return Promise.reject(error);
    }

    // If a refresh is already in flight, queue this request.
    if (_isRefreshing) {
      return new Promise((resolve, reject) => {
        _refreshQueue.push((newToken, err) => {
          if (err || !newToken) return reject(err || error);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(api(originalRequest));
        });
      });
    }

    _isRefreshing = true;

    try {
      // Plain axios — bypass our interceptors for the refresh call.
      const res = await axios.post(
        `${get_domain()}/api/token/refresh/`,
        { refresh: refreshToken },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const newAccess = res.data.access;
      localStorage.setItem('access_token', newAccess);
      if (res.data.refresh) {
        localStorage.setItem('refresh_token', res.data.refresh);
      }

      // Notify AuthContext so React state stays in sync.
      window.dispatchEvent(new CustomEvent('token-refreshed', { detail: { access: newAccess } }));

      _isRefreshing = false;
      _processQueue(newAccess);

      // Retry the original request with the fresh token.
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return api(originalRequest);
    } catch (refreshError) {
      _isRefreshing = false;
      _rejectQueue(refreshError);

      const status = refreshError.response?.status;
      if (status === 401 || status === 403) {
        // Refresh token is definitively invalid — force logout.
        window.dispatchEvent(new Event('unauthorized'));
      }
      return Promise.reject(refreshError);
    }
  }
);

/**
 * 5. DATASERVICE: Generic CRUD wrapper
 * Clean, reusable methods for your project ecosystem.
 */
export const DataService = {
  formatUrl: (endpoint) => endpoint.replace(/^\/+|\/+$/g, ""),

  getAll: (endpoint, params = {}) => {
    const url = DataService.formatUrl(endpoint);
    return api.get(`${url}/`, { params });
  },

  getOne: (endpoint, id) => {
    const url = DataService.formatUrl(endpoint);
    return api.get(`${url}/${id}/`);
  },

  create: (endpoint, data) => {
    const url = DataService.formatUrl(endpoint);
    return api.post(`${url}/`, data);
  },

  update: (endpoint, id, data) => {
    const url = DataService.formatUrl(endpoint);
    // Uses PUT for full updates; switch to .patch if preferred
    return api.put(`${url}/${id}/`, data);
  },

  delete: (endpoint, id) => {
    const url = DataService.formatUrl(endpoint);
    return api.delete(`${url}/${id}/`);
  },
};

export const EmailService = {};

export default api;
