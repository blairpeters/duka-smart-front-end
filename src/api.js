import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Before every request: attach the login token if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// After every response: if the token is rejected, send the user to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config && error.config.url.includes('/auth/login');
    if (error.response && error.response.status === 401 && !isLoginCall) {
      localStorage.removeItem('access');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Turns an API error into a readable message
export function getError(err) {
  const data = err.response && err.response.data;
  if (!data) return 'Network error. Is the backend running?';
  if (typeof data === 'string') return 'Server error. Check the backend terminal.';
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, msg]) => `${field}: ${Array.isArray(msg) ? msg.join(' ') : msg}`)
    .join(' | ');
}

export default api;