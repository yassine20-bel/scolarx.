import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // L'URL de base de votre API Laravel
  withCredentials: true, // Important pour l'authentification basée sur les sessions/cookies
});

export default api;