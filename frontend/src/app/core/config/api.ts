/**
 * Préfixe de toutes les requêtes vers l'API.
 * URL relative : en développement, le proxy d'Angular (proxy.conf.json) redirige /api vers
 * http://localhost:5000 ; dans Docker, c'est Nginx qui s'en charge. Aucune URL n'est donc
 * écrite en dur et il n'y a pas de problème de CORS.
 */
export const API_URL = '/api';
