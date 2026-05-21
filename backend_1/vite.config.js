import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react'; // 1. AJOUTE CETTE LIGNE

export default defineConfig({
    plugins: [
        laravel({
            // 2. CHANGE 'resources/js/app.js' par 'resources/js/app.jsx'
            input: ['resources/css/app.css', 'resources/js/app.jsx'], 
            refresh: true,
        }),
        tailwindcss(),
        react(), // 3. AJOUTE CETTE LIGNE
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});