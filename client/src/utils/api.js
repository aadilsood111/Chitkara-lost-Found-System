import axios from 'axios';

export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const getAssetUrl = (assetPath) => {
  if (!assetPath) return '';
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  return `${API_BASE}${assetPath}`;
};

const api = axios.create({
  baseURL: `${API_BASE}/api`
});

// Attach Authorization token to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chitkara_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
