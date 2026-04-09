import axios from 'axios';

const BASE_URL = 'https://PromoStudent.smarterasp.net/api'; // !!!

const api = axios.create({
    baseURL: BASE_URL,
});

// Перехватчик для добавления JWT токена ко всем запросам (понадобится для админки)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;