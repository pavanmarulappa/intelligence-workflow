// src/utils/axiosConfig.js
import axios from 'axios';

// Get the API URL from environment variables or use default
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important: sends cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add admin token to requests
api.interceptors.request.use(
  (config) => {
    // ✅ Add admin token to Authorization header
    const token = localStorage.getItem('iwf_admin_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Don't try to refresh for auth endpoints
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/admin/auth/login") &&
      !originalRequest.url.includes("/admin/auth/logout") &&
      !originalRequest.url.includes("/admin/auth/refresh-token")
    ) {
      originalRequest._retry = true;

      try {
        // ✅ Use admin refresh token endpoint
        const refreshToken = localStorage.getItem('iwf_admin_refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }
        
        const response = await api.post("/admin/auth/refresh-token", {
          refresh_token: refreshToken
        });
        
        // ✅ Store new access token
        if (response.data.access_token) {
          localStorage.setItem('iwf_admin_access_token', response.data.access_token);
        }
        
        // ✅ Update Authorization header and retry
        originalRequest.headers.Authorization = `Bearer ${response.data.access_token}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        console.error("Refresh token failed:", refreshError);
        
        // ✅ Clear ALL data on refresh failure
        localStorage.clear();
        sessionStorage.clear();
        
        // ✅ Specifically remove all auth items
        localStorage.removeItem('iwf_admin_access_token');
        localStorage.removeItem('iwf_admin_refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('rememberEmail');
        
        // ✅ Clear all cookies
        const cookies = document.cookie.split(";");
        for (let i = 0; i < cookies.length; i++) {
          const cookie = cookies[i];
          const eqPos = cookie.indexOf("=");
          const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
          
          if (name) {
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + window.location.hostname;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=localhost";
          }
        }
        
        // ✅ Specifically target auth cookies
        ['iwf_admin_access_token', 'iwf_admin_refresh_token', 'access_token', 'refresh_token', 'token', 'session'].forEach(name => {
          document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
          document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + window.location.hostname;
          document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=localhost";
        });

        // Redirect to login
        window.location.replace("/login");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;