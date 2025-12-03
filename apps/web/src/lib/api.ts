import axios from 'axios';

export const api = axios.create({
  baseURL: (import.meta as any).env.VITE_API_BASE || 'http://localhost:4000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});