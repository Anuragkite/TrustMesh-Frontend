import axios from 'axios';

const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:8080/api/v1',

  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the authenticated session token.
axiosClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('tm_token');

    const path = String(config.url || '').split('?')[0];

    const isAuthRequest =
      /(?:^|\/)auth\/(login|register-client|register-freelancer)\/?$/.test(path);

    if (token && !isAuthRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },

  (error) => Promise.reject(error)
);

export default axiosClient;