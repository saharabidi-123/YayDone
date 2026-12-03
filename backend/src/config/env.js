// Centralise la lecture des variables d'environnement.
// En local, elles viennent du fichier .env ; dans Docker, de docker-compose.yml.
// Chaque variable a une valeur par défaut pour que le projet démarre même sans .env.
import 'dotenv/config';

export const env = {
  port: Number(process.env.API_PORT ?? 5000),
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.POSTGRES_USER ?? 'yaydone',
    password: process.env.POSTGRES_PASSWORD ?? 'changeme',
    database: process.env.POSTGRES_DB ?? 'yaydone',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:4200',
  timezone: process.env.APP_TIMEZONE ?? 'Africa/Tunis',
};
