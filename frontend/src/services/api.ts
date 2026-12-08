import axios from 'axios';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Supports HTTP-only cookies
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fixlocal_token') || sessionStorage.getItem('fixlocal_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with automatic token refresh on 401
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loop on auth endpoints
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      const refreshToken =
        localStorage.getItem('fixlocal_refresh_token') ||
        sessionStorage.getItem('fixlocal_refresh_token');

      if (!refreshToken) {
        localStorage.removeItem('fixlocal_token');
        localStorage.removeItem('fixlocal_user');
        sessionStorage.removeItem('fixlocal_token');
        sessionStorage.removeItem('fixlocal_user');
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_BASE}/auth/refresh`,
          { refresh_token: refreshToken },
          { withCredentials: true }
        );

        const newAccessToken = res.data.access_token;
        const newRefreshToken = res.data.refresh_token;

        if (localStorage.getItem('fixlocal_token')) {
          localStorage.setItem('fixlocal_token', newAccessToken);
          if (newRefreshToken) localStorage.setItem('fixlocal_refresh_token', newRefreshToken);
        } else {
          sessionStorage.setItem('fixlocal_token', newAccessToken);
          if (newRefreshToken) sessionStorage.setItem('fixlocal_refresh_token', newRefreshToken);
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('fixlocal_token');
        localStorage.removeItem('fixlocal_refresh_token');
        localStorage.removeItem('fixlocal_user');
        sessionStorage.removeItem('fixlocal_token');
        sessionStorage.removeItem('fixlocal_refresh_token');
        sessionStorage.removeItem('fixlocal_user');
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
