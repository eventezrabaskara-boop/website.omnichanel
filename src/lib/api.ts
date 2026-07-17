import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const baseURL = String(config.baseURL ?? '').replace(/\/+$/, '');
  const url = String(config.url ?? '');

  if (url.startsWith('/')) {
    const normalizedUrl = url.startsWith(baseURL + '/') || url === baseURL ? url : `${baseURL}${url}`;
    config.url = normalizedUrl;
    config.baseURL = '';
  }

  return config;
});

export default api;
