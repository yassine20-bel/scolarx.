// resources/js/app.jsx
import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { AuthProvider, useAuth } from './AuthContext';
import './i18n'; // Assurez-vous que i18n est bien initialisé

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            {/* Si non connecté, on va au login, sinon au dashboard */}
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
            
            {/* Route protégée */}
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            
            {/* Redirection par défaut */}
            <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        </Routes>
    );
}

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <React.StrictMode>
            <AuthProvider>
                <Router>
                    <App />
                </Router>
            </AuthProvider>
        </React.StrictMode>
    );
}