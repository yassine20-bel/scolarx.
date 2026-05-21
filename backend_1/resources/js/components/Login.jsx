import { router } from '@inertiajs/react';

const handleSubmit = (e) => {
    e.preventDefault();
    router.post('/login', form); // Inertia s'occupe de tout (CSRF, redirection, etc.)
};