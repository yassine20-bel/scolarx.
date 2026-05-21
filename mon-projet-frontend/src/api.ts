import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    withCredentials: true, // Crucial pour les sessions Laravel
    headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
    }
});

// Fonction pour récupérer le cookie CSRF avant de se connecter
export const getCsrfCookie = () => axios.get('http://localhost:8000/sanctum/csrf-cookie', { withCredentials: true });

export default api;
