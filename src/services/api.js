import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const api = axios.create({
    baseURL: 'http://localhost:8080',
    // other configs...
});

// Add a request interceptor to inject the token
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add a response interceptor to catch 401s globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            console.warn("Token expired or invalid. Logging out...");
            // Automatically log the user out and clear Zustand state
            useAuthStore.getState().logout();
            
            // Redirect to login page
            window.location.href = '/'; 
        }
        return Promise.reject(error);
    }
);

export default api;