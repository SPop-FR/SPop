export const environment = {
    production: false,
    apiUrl: '/api', // Le proxy s'occupera de rediriger ça vers le port 8000
    keycloak: {
        url: 'http://localhost:8080',
        realm: 'spop',
        clientId: 'spop',
    }
};