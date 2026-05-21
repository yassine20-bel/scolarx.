<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    // Définit sur quels chemins les règles CORS s'appliquent (toute l'API et Sanctum)
    'paths' => ['api/*', 'sanctum/csrf-cookie', 'login', 'logout', 'register'],

    // Autorise les méthodes HTTP nécessaires
    'allowed_methods' => ['*'],

    // Autorise votre frontend React
    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://localhost:3001',
    ],

    'allowed_origins_patterns' => [],

    // Autorise tous les headers (Content-Type, X-Requested-With, Authorization, etc.)
    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /* | IMPORTANT : Doit être à 'true' pour permettre l'envoi des cookies 
    | de session et du token CSRF depuis React (Axios withCredentials: true)
    */
    'supports_credentials' => true,

];