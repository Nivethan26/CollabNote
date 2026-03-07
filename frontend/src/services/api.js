// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Attach JWT token for every request
api.interceptors.request.use(
  (config) => {
    // IMPORTANT: token key unga project la different na change pannunga
    const token = sessionStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Optional: helpful response logging (debug)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // comment out if you don't want logs
    console.error(
      'API Error:',
      error?.response?.status,
      error?.response?.data || error?.message
    );
    return Promise.reject(error);
  }
);

export default api;