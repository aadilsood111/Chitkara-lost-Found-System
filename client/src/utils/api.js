import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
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
