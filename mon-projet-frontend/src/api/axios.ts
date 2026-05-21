import axios from 'axios';
import i18n from '../i18n';

const rawBaseURL = import.meta.env.VITE_API_URL ?? '/api';
let baseURL = rawBaseURL.trim();
if (!baseURL.match(/^https?:\/\//) && !baseURL.startsWith('/')) {
    baseURL = `/${baseURL}`;
}
if (baseURL.endsWith('/')) {
    baseURL = baseURL.slice(0, -1);
}

const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
    }
});

// Fonction pour récupérer le cookie CSRF
export const getCsrfCookie = async () => {
    return await axios.get('/sanctum/csrf-cookie', { withCredentials: true });
};

// Intercepteur pour s'assurer que le token CSRF est envoyé
api.interceptors.request.use((config) => {
    // Ajouter la locale
    if (config.headers) {
        config.headers['X-Locale'] = i18n.language;
    }

    // Lire le cookie XSRF-TOKEN manuellement si nécessaire (fallback)
    const name = 'XSRF-TOKEN=';
    const decodedCookie = decodeURIComponent(document.cookie);
    const ca = decodedCookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1);
        if (c.indexOf(name) === 0) {
            const token = c.substring(name.length, c.length);
            if (config.headers) {
                config.headers['X-XSRF-TOKEN'] = token;
            }
        }
    }

    return config;
});

export default api;
