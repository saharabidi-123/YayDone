// Configuration OpenAPI 3. swagger-jsdoc lit les commentaires @openapi
// placés au-dessus de chaque route et génère la documentation affichée par Swagger UI.
import swaggerJsdoc from 'swagger-jsdoc';

const definition = {
  openapi: '3.0.3',
  info: {
    title: 'YayDone API',
    version: '1.0.0',
    description:
      "API REST de **YayDone**, la to-do list sans stress.\n\n" +
      '1. Créez un compte avec `POST /api/auth/register` ou connectez-vous avec `POST /api/auth/login` ' +
      '(compte de démo : `sahar@yaydone.dev` / `Demo1234!`).\n' +
      '2. Copiez le `token` reçu, cliquez sur **Authorize** et collez-le.\n' +
      '3. Toutes les routes protégées sont alors utilisables.',
  },
  servers: [{ url: '/', description: 'Serveur courant' }],
  tags: [
    { name: 'Santé', description: "État de l'API" },
    { name: 'Authentification', description: 'Inscription, connexion, utilisateur courant' },
    { name: 'Catégories', description: "Catégories libres créées par chaque utilisateur" },
    { name: 'Tâches', description: 'Tâches personnelles et tâches reçues' },
    { name: 'Projets', description: 'Projets partagés et propositions de tâches' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Tâche introuvable' },
          details: { type: 'array', items: { type: 'string' }, example: ['title est obligatoire'] },
        },
      },
    },
    responses: {
      BadRequest: {
        description: 'Données invalides',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Unauthorized: {
        description: 'Jeton absent, invalide ou expiré',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Forbidden: {
        description: "Action non autorisée pour l'utilisateur connecté",
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      NotFound: {
        description: 'Ressource introuvable',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition,
  // Fichiers où chercher les commentaires @openapi (chemin relatif au dossier backend)
  apis: ['./src/routes/*.js'],
});
