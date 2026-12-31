export const environment = {
    production: true,
    apiUrl: '/api',
    keycloak: {
        url: `${window.location.origin}/auth`,
        realm: 'spop',
        clientId: 'spop',
    },
};