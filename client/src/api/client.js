import axios from 'axios';

export const TOKEN_KEY = 'et_token';

const api = axios.create({ baseURL: '/api' });

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, drop it and go to login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/** Normalizes an axios error into { message, errors } for forms. */
export function parseApiError(error) {
  const data = error?.response?.data;
  return {
    message: data?.message || error?.message || 'Something went wrong',
    errors: data?.errors || {},
  };
}

export default api;
