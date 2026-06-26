import axios from 'axios';

// Use the Vite proxy path so all requests go through the dev server,
// avoiding CORS issues entirely. The proxy in vite.config.ts forwards
// /api/* → http://backend:5000/*.
const API_URL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({
  baseURL: API_URL,
});

client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default client;
