import axios from 'axios';

// Changed: read the API base URL from env so the frontend can be pointed at the correct backend easily.
const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

// Create an axios instance with base URL pointing to Spring Boot backend
const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor: handle 401 (unauthorized) globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Changed: clear both auth values so stale usernames do not remain after logout/expiry.
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
