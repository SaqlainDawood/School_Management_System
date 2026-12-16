import axios from 'axios';

// Use import.meta.env for Vite
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor — handle 401 (only redirect to /login from protected portal routes)
const PROTECTED_PREFIXES = [
  '/superadmin',
  '/admin',
  '/teacher',
  '/student',
  '/parent',
  '/coordinator',
  '/examination',
  '/profile',
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const pathname = window.location.pathname;
    const isProtectedRoute = PROTECTED_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix)
    );
    const isLoginRequest = error.config?.url?.includes('/auth/login');

    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (isProtectedRoute) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;