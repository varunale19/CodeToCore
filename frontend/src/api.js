import axios from "axios";

const API_BASE = "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  console.log("API Request:", config.method?.toUpperCase(), config.url);
  console.log("Token exists:", !!token);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log("Token added to headers");
  }
  return config;
});

// Temporarily disable response interceptor to prevent auto-logout
/*
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);
    console.error("Response status:", error.response?.status);
    console.error("Response URL:", error.config?.url);
    
    if (error.response?.status === 401) {
      console.warn("401 Unauthorized - checking if should logout");
      
      // Don't auto-logout if it's an admin page data loading request
      // This prevents the page from disappearing during initial load
      const isAdminDataRequest = error.config?.url?.includes('/admin/');
      const isInitialLoad = window.location.pathname === '/admin';
      
      if (isAdminDataRequest && isInitialLoad) {
        console.warn("401 on admin data load - not auto-logging out to prevent page disappearance");
        return Promise.reject(error);
      }
      
      console.warn("401 Unauthorized - logging out");
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Only redirect if not already on login page
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);
*/
